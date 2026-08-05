import { db } from "@/lib/db";
import type { AttendanceStatus } from "@/generated/prisma/client";

export class AttendanceError extends Error {}

export async function getTeacherOccurrences(params: { teacherId: string; from: Date; to: Date }) {
  const occurrences = await db.classOccurrence.findMany({
    where: {
      teacherId: params.teacherId,
      startAt: { gte: params.from, lte: params.to },
    },
    include: {
      discipline: true,
      location: true,
      _count: { select: { bookings: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { startAt: "asc" },
  });

  return occurrences.map((o) => ({ ...o, confirmedCount: o._count.bookings }));
}

// Clases pasadas donde todavía queda alguna reserva confirmada sin
// asistencia cargada — para recordarle a la profesora que le falta marcar.
export async function getPendingAttendanceOccurrences(teacherId: string) {
  const occurrences = await db.classOccurrence.findMany({
    where: {
      teacherId,
      startAt: { lt: new Date() },
      bookings: {
        some: { status: "CONFIRMED", attendance: null },
      },
    },
    include: {
      discipline: true,
      location: true,
      _count: { select: { bookings: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { startAt: "desc" },
    take: 10,
  });

  return occurrences.map((o) => ({ ...o, confirmedCount: o._count.bookings }));
}

export async function getOccurrenceRoster(occurrenceId: string, teacherId: string) {
  const occurrence = await db.classOccurrence.findUniqueOrThrow({
    where: { id: occurrenceId },
    include: { discipline: true, location: true },
  });

  if (occurrence.teacherId !== teacherId) {
    throw new AttendanceError("Esta clase no te pertenece.");
  }

  const bookings = await db.booking.findMany({
    where: { classOccurrenceId: occurrenceId, status: "CONFIRMED" },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, phone: true } },
      attendance: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return { occurrence, bookings };
}

export async function markAttendance(params: {
  bookingId: string;
  teacherId: string;
  status: AttendanceStatus;
  notes?: string;
}) {
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: params.bookingId },
    include: { classOccurrence: true },
  });

  if (booking.classOccurrence.teacherId !== params.teacherId) {
    throw new AttendanceError("Esta reserva no pertenece a una de tus clases.");
  }

  return db.attendance.upsert({
    where: { bookingId: params.bookingId },
    update: { status: params.status, notes: params.notes, markedByUserId: params.teacherId },
    create: {
      bookingId: params.bookingId,
      status: params.status,
      notes: params.notes,
      markedByUserId: params.teacherId,
    },
  });
}
