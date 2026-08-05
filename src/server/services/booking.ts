import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE, studioStartOfDay } from "@/lib/timezone";
import {
  notifyBookingCancelled,
  notifyBookingConfirmed,
  notifyBookingRescheduled,
  notifyWaitlistOffer,
} from "@/server/services/notifications";

export class BookingError extends Error {}

// Las notificaciones son un efecto secundario best-effort: nunca deben
// hacer fallar la operación de negocio que las dispara.
function notifySafely(fn: () => Promise<void>) {
  fn().catch((error) => {
    console.error("[notifications] error inesperado:", error);
  });
}

const WAITLIST_OFFER_WINDOW_HOURS = 2;
const HERO_PREVIEW_DAYS = 5;
const HERO_PREVIEW_SLOTS_PER_DAY = 2;

async function countConfirmedBookings(
  tx: Parameters<Parameters<typeof db.$transaction>[0]>[0],
  occurrenceId: string
) {
  return tx.booking.count({
    where: { classOccurrenceId: occurrenceId, status: "CONFIRMED" },
  });
}

export async function getOccurrenceAvailability(occurrenceId: string) {
  const occurrence = await db.classOccurrence.findUniqueOrThrow({
    where: { id: occurrenceId },
    include: { _count: { select: { bookings: { where: { status: "CONFIRMED" } } } } },
  });
  const spotsLeft = occurrence.capacity - occurrence._count.bookings;
  return { occurrence, spotsLeft: Math.max(spotsLeft, 0) };
}

export async function listUpcomingOccurrences(filters: {
  disciplineId?: string;
  teacherId?: string;
  locationId?: string;
  excludeOccurrenceId?: string;
  from: Date;
  to: Date;
}) {
  const occurrences = await db.classOccurrence.findMany({
    where: {
      status: "SCHEDULED",
      disciplineId: filters.disciplineId,
      teacherId: filters.teacherId,
      locationId: filters.locationId,
      id: filters.excludeOccurrenceId ? { not: filters.excludeOccurrenceId } : undefined,
      startAt: { gte: filters.from, lte: filters.to },
    },
    include: {
      discipline: true,
      teacher: { select: { id: true, firstName: true, lastName: true } },
      location: true,
      _count: { select: { bookings: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { startAt: "asc" },
  });

  return occurrences.map((occurrence) => ({
    ...occurrence,
    spotsLeft: Math.max(occurrence.capacity - occurrence._count.bookings, 0),
  }));
}

export async function createBooking(params: {
  occurrenceId: string;
  userId: string;
  notes?: string;
}) {
  const booking = await db.$transaction(async (tx) => {
    const occurrence = await tx.classOccurrence.findUniqueOrThrow({
      where: { id: params.occurrenceId },
    });

    if (occurrence.status !== "SCHEDULED") {
      throw new BookingError("Esta clase fue cancelada.");
    }
    if (occurrence.startAt < new Date()) {
      throw new BookingError("Esta clase ya pasó.");
    }

    const alreadyBooked = await tx.booking.findFirst({
      where: {
        classOccurrenceId: params.occurrenceId,
        userId: params.userId,
        status: "CONFIRMED",
      },
    });
    if (alreadyBooked) {
      throw new BookingError("Ya tenés una reserva confirmada para esta clase.");
    }

    const confirmedCount = await countConfirmedBookings(tx, params.occurrenceId);
    if (confirmedCount >= occurrence.capacity) {
      throw new BookingError("La clase está completa. Anotate en la lista de espera.");
    }

    return tx.booking.create({
      data: {
        studioId: occurrence.studioId,
        classOccurrenceId: params.occurrenceId,
        userId: params.userId,
        notes: params.notes,
      },
    });
  });

  notifySafely(() => notifyBookingConfirmed(booking.id));

  return booking;
}

export async function cancelBooking(params: { bookingId: string; userId: string }) {
  const booking = await db.booking.findUniqueOrThrow({ where: { id: params.bookingId } });
  if (booking.userId !== params.userId) {
    throw new BookingError("Esta reserva no te pertenece.");
  }
  if (booking.status !== "CONFIRMED") {
    throw new BookingError("Esta reserva ya no está activa.");
  }

  await db.booking.update({
    where: { id: params.bookingId },
    data: { status: "CANCELLED", cancelledAt: new Date() },
  });

  notifySafely(() => notifyBookingCancelled(booking.id));

  await promoteNextWaitlistEntry(booking.classOccurrenceId);
}

export async function rescheduleBooking(params: {
  bookingId: string;
  userId: string;
  newOccurrenceId: string;
}) {
  const newBooking = await db.$transaction(async (tx) => {
    const booking = await tx.booking.findUniqueOrThrow({ where: { id: params.bookingId } });
    if (booking.userId !== params.userId) {
      throw new BookingError("Esta reserva no te pertenece.");
    }
    if (booking.status !== "CONFIRMED") {
      throw new BookingError("Esta reserva ya no está activa.");
    }

    const newOccurrence = await tx.classOccurrence.findUniqueOrThrow({
      where: { id: params.newOccurrenceId },
    });
    if (newOccurrence.status !== "SCHEDULED") {
      throw new BookingError("Esa clase fue cancelada.");
    }
    if (newOccurrence.startAt < new Date()) {
      throw new BookingError("Esa clase ya pasó.");
    }

    const confirmedCount = await countConfirmedBookings(tx, params.newOccurrenceId);
    if (confirmedCount >= newOccurrence.capacity) {
      throw new BookingError("La nueva clase está completa.");
    }

    await tx.booking.update({
      where: { id: booking.id },
      data: { status: "RESCHEDULED", cancelledAt: new Date() },
    });

    return tx.booking.create({
      data: {
        studioId: newOccurrence.studioId,
        classOccurrenceId: params.newOccurrenceId,
        userId: params.userId,
        notes: booking.notes,
        rescheduledFromId: booking.id,
      },
    });
  });

  notifySafely(() => notifyBookingRescheduled(newBooking.id));

  return newBooking;
}

export async function joinWaitlist(params: { occurrenceId: string; userId: string }) {
  const occurrence = await db.classOccurrence.findUniqueOrThrow({
    where: { id: params.occurrenceId },
  });
  if (occurrence.status !== "SCHEDULED" || occurrence.startAt < new Date()) {
    throw new BookingError("Esta clase ya no está disponible.");
  }

  const existing = await db.waitlistEntry.findFirst({
    where: {
      classOccurrenceId: params.occurrenceId,
      userId: params.userId,
      status: { in: ["WAITING", "OFFERED"] },
    },
  });
  if (existing) {
    throw new BookingError("Ya estás en la lista de espera de esta clase.");
  }

  return db.waitlistEntry.create({
    data: {
      studioId: occurrence.studioId,
      classOccurrenceId: params.occurrenceId,
      userId: params.userId,
    },
  });
}

// Al liberarse un cupo (cancelación), le ofrece el lugar a quien está
// primero en la lista de espera, con un tiempo límite para confirmar.
async function promoteNextWaitlistEntry(occurrenceId: string) {
  const next = await db.waitlistEntry.findFirst({
    where: { classOccurrenceId: occurrenceId, status: "WAITING" },
    orderBy: { createdAt: "asc" },
  });
  if (!next) return;

  await db.waitlistEntry.update({
    where: { id: next.id },
    data: {
      status: "OFFERED",
      offeredAt: new Date(),
      offerExpiresAt: new Date(Date.now() + WAITLIST_OFFER_WINDOW_HOURS * 60 * 60 * 1000),
    },
  });

  notifySafely(() => notifyWaitlistOffer(next.id));
}

export async function confirmWaitlistOffer(params: { waitlistEntryId: string; userId: string }) {
  const booking = await db.$transaction(async (tx) => {
    const entry = await tx.waitlistEntry.findUniqueOrThrow({
      where: { id: params.waitlistEntryId },
    });
    if (entry.userId !== params.userId) {
      throw new BookingError("Este ofrecimiento no te pertenece.");
    }
    if (entry.status !== "OFFERED") {
      throw new BookingError("Este ofrecimiento ya no está disponible.");
    }
    if (entry.offerExpiresAt && entry.offerExpiresAt < new Date()) {
      await tx.waitlistEntry.update({ where: { id: entry.id }, data: { status: "EXPIRED" } });
      throw new BookingError("El tiempo para confirmar este lugar ya venció.");
    }

    const occurrence = await tx.classOccurrence.findUniqueOrThrow({
      where: { id: entry.classOccurrenceId },
    });
    const confirmedCount = await countConfirmedBookings(tx, entry.classOccurrenceId);
    if (confirmedCount >= occurrence.capacity) {
      throw new BookingError("El cupo ya no está disponible.");
    }

    await tx.waitlistEntry.update({ where: { id: entry.id }, data: { status: "CONVERTED" } });

    return tx.booking.create({
      data: {
        studioId: occurrence.studioId,
        classOccurrenceId: entry.classOccurrenceId,
        userId: params.userId,
      },
    });
  });

  notifySafely(() => notifyBookingConfirmed(booking.id));

  return booking;
}

// Vista previa real (no datos de ejemplo) para el mini-calendario del hero
// de la landing: próximos días con clases programadas y sus cupos.
export async function getHeroWeekPreview() {
  const from = studioStartOfDay();
  const to = addDays(from, HERO_PREVIEW_DAYS);

  const occurrences = await db.classOccurrence.findMany({
    where: { status: "SCHEDULED", startAt: { gte: from, lt: to } },
    include: {
      discipline: true,
      _count: { select: { bookings: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { startAt: "asc" },
  });

  const byDay = new Map<
    string,
    { day: string; date: string; slots: { time: string; label: string; spotsLeft: number; capacity: number }[] }
  >();

  for (const occurrence of occurrences) {
    const zoned = toZonedTime(occurrence.startAt, STUDIO_TIMEZONE);
    const dayKey = format(zoned, "yyyy-MM-dd");

    if (!byDay.has(dayKey)) {
      byDay.set(dayKey, {
        day: format(zoned, "EEE", { locale: es }),
        date: format(zoned, "dd"),
        slots: [],
      });
    }

    const dayEntry = byDay.get(dayKey)!;
    if (dayEntry.slots.length >= HERO_PREVIEW_SLOTS_PER_DAY) continue;

    dayEntry.slots.push({
      time: format(zoned, "HH:mm"),
      label: occurrence.discipline.name,
      spotsLeft: Math.max(occurrence.capacity - occurrence._count.bookings, 0),
      capacity: occurrence.capacity,
    });
  }

  return Array.from(byDay.values());
}

export async function leaveWaitlist(params: { waitlistEntryId: string; userId: string }) {
  const entry = await db.waitlistEntry.findUniqueOrThrow({ where: { id: params.waitlistEntryId } });
  if (entry.userId !== params.userId) {
    throw new BookingError("Este ofrecimiento no te pertenece.");
  }
  await db.waitlistEntry.update({ where: { id: entry.id }, data: { status: "EXPIRED" } });
}

// Corre periódicamente (cron, Etapa 7): vence los ofrecimientos de lista de
// espera que nadie confirmó a tiempo y le pasa el cupo a la siguiente
// persona en la fila.
export async function expireStaleWaitlistOffers(now: Date = new Date()) {
  const stale = await db.waitlistEntry.findMany({
    where: { status: "OFFERED", offerExpiresAt: { lt: now } },
  });

  for (const entry of stale) {
    await db.waitlistEntry.update({ where: { id: entry.id }, data: { status: "EXPIRED" } });
    await promoteNextWaitlistEntry(entry.classOccurrenceId);
  }

  return { expired: stale.length };
}
