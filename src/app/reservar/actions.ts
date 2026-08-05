"use server";

import bcrypt from "bcryptjs";
import { addDays } from "date-fns";
import { fromZonedTime } from "date-fns-tz";
import { db } from "@/lib/db";
import { signIn } from "@/lib/auth";
import { getValidatedSession } from "@/lib/auth-helpers";
import { getDefaultStudio } from "@/server/services/studio";
import {
  createBooking,
  joinWaitlist,
  BookingError,
} from "@/server/services/booking";
import { registerSchema } from "@/lib/validations/auth";
import { STUDIO_TIMEZONE, studioDayKey, studioStartOfDay } from "@/lib/timezone";
import { enforceRateLimit, getClientIp, RateLimitError } from "@/lib/rate-limit";

const SALT_ROUNDS = 10;
const BOOKING_HORIZON_DAYS = 21;

export async function getDisciplines() {
  const studio = await getDefaultStudio();
  return db.discipline.findMany({ where: { studioId: studio.id }, orderBy: { name: "asc" } });
}

export async function getTeachersForDiscipline(disciplineId: string) {
  const teacherLinks = await db.classTemplate.findMany({
    where: { disciplineId, active: true },
    distinct: ["teacherId"],
    include: {
      teacher: {
        select: { id: true, firstName: true, lastName: true, specialties: true, photoUrl: true },
      },
    },
  });
  return teacherLinks.map((link) => link.teacher);
}

export async function getLocationsForSelection(disciplineId: string, teacherId: string) {
  const locationLinks = await db.classTemplate.findMany({
    where: { disciplineId, teacherId, active: true },
    distinct: ["locationId"],
    include: { location: true },
  });
  return locationLinks.map((link) => link.location);
}

export async function getAvailableDates(filters: {
  disciplineId: string;
  teacherId: string;
  locationId: string;
}) {
  const from = studioStartOfDay();
  const to = addDays(from, BOOKING_HORIZON_DAYS);

  const occurrences = await db.classOccurrence.findMany({
    where: {
      status: "SCHEDULED",
      disciplineId: filters.disciplineId,
      teacherId: filters.teacherId,
      locationId: filters.locationId,
      startAt: { gte: from, lt: to },
    },
    select: { startAt: true },
    orderBy: { startAt: "asc" },
  });

  const uniqueDays = new Set(occurrences.map((o) => studioDayKey(o.startAt)));
  return Array.from(uniqueDays);
}

export async function getSlotsForDate(filters: {
  disciplineId: string;
  teacherId: string;
  locationId: string;
  date: string; // "yyyy-MM-dd", hora de pared de Buenos Aires
}) {
  const dayStart = fromZonedTime(`${filters.date}T00:00:00`, STUDIO_TIMEZONE);
  const to = addDays(dayStart, 1);
  // Si el día elegido es hoy, no ofrecer horarios que ya pasaron.
  const from = dayStart > new Date() ? dayStart : new Date();

  const occurrences = await db.classOccurrence.findMany({
    where: {
      status: "SCHEDULED",
      disciplineId: filters.disciplineId,
      teacherId: filters.teacherId,
      locationId: filters.locationId,
      startAt: { gte: from, lt: to },
    },
    include: { _count: { select: { bookings: { where: { status: "CONFIRMED" } } } } },
    orderBy: { startAt: "asc" },
  });

  return occurrences.map((o) => ({
    id: o.id,
    startAt: o.startAt.toISOString(),
    endAt: o.endAt.toISOString(),
    capacity: o.capacity,
    spotsLeft: Math.max(o.capacity - o._count.bookings, 0),
  }));
}

export type ConfirmBookingState =
  | { error?: string; existingAccount?: boolean; joinedWaitlist?: boolean; success?: boolean }
  | undefined;

export async function confirmBookingAction(
  _prevState: ConfirmBookingState,
  formData: FormData
): Promise<ConfirmBookingState> {
  const occurrenceId = formData.get("occurrenceId");
  const notes = String(formData.get("notes") ?? "");
  const wantsWaitlist = formData.get("joinWaitlist") === "true";

  if (typeof occurrenceId !== "string" || !occurrenceId) {
    return { error: "Elegí una clase para reservar." };
  }

  const session = await getValidatedSession();
  let userId = session?.user?.id;

  if (!userId) {
    try {
      // Solo se limita la ruta de invitado (crea cuenta al reservar) — un
      // alumno ya logueado reservando varias clases seguidas no debe verse
      // afectado.
      await enforceRateLimit("reservar-invitado", await getClientIp(), 8, 10 * 60);
    } catch (error) {
      if (error instanceof RateLimitError) return { error: error.message };
      throw error;
    }

    const parsed = registerSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Revisá tus datos." };
    }

    const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) {
      return {
        error: "Ya existe una cuenta con ese email.",
        existingAccount: true,
      };
    }

    const studio = await getDefaultStudio();
    const passwordHash = await bcrypt.hash(parsed.data.password, SALT_ROUNDS);
    const user = await db.user.create({
      data: {
        studioId: studio.id,
        role: "ALUMNO",
        email: parsed.data.email,
        passwordHash,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        phone: parsed.data.phone || null,
      },
    });
    userId = user.id;

    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  }

  try {
    if (wantsWaitlist) {
      await joinWaitlist({ occurrenceId, userId });
      return { success: true, joinedWaitlist: true };
    }

    await createBooking({ occurrenceId, userId, notes });
    return { success: true };
  } catch (error) {
    if (error instanceof BookingError) {
      return { error: error.message };
    }
    throw error;
  }
}
