import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { studio as studioContent } from "@/lib/content/site";
import { sendEmail, isEmailConfigured } from "@/server/integrations/email/client";
import {
  bookingCancelledEmail,
  bookingConfirmedEmail,
  bookingRescheduledEmail,
  classReminderEmail,
  membershipExpiringEmail,
  studioNewBookingEmail,
  teacherBookingCancelledEmail,
  teacherNewBookingEmail,
  waitlistOfferEmail,
} from "@/server/integrations/email/templates";
import { sendWhatsAppText, isWhatsAppConfigured } from "@/server/integrations/whatsapp/client";
import type { NotificationType } from "@/generated/prisma/client";

function formatDate(date: Date) {
  return format(toZonedTime(date, STUDIO_TIMEZONE), "EEEE d 'de' MMMM", { locale: es });
}
function formatTime(date: Date) {
  return format(toZonedTime(date, STUDIO_TIMEZONE), "HH:mm");
}

// Envuelve el envío + el registro en NotificationLog. Nunca deja que un
// error de un proveedor externo (WhatsApp/email) interrumpa la operación de
// negocio que lo disparó (reservar, cancelar, etc.) — se loguea y listo.
async function sendAndLog(params: {
  studioId: string;
  type: NotificationType;
  bookingId?: string;
  membershipId?: string;
  waitlistEntryId?: string;
  email?: { to: string; subject: string; html: string };
  whatsapp?: { to: string; text: string };
}) {
  if (params.email) {
    try {
      if (!isEmailConfigured()) {
        await db.notificationLog.create({
          data: {
            studioId: params.studioId,
            channel: "EMAIL",
            type: params.type,
            recipient: params.email.to,
            status: "SKIPPED_NOT_CONFIGURED",
            bookingId: params.bookingId,
            membershipId: params.membershipId,
            waitlistEntryId: params.waitlistEntryId,
          },
        });
      } else {
        await sendEmail(params.email);
        await db.notificationLog.create({
          data: {
            studioId: params.studioId,
            channel: "EMAIL",
            type: params.type,
            recipient: params.email.to,
            status: "SENT",
            bookingId: params.bookingId,
            membershipId: params.membershipId,
            waitlistEntryId: params.waitlistEntryId,
          },
        });
      }
    } catch (error) {
      await db.notificationLog
        .create({
          data: {
            studioId: params.studioId,
            channel: "EMAIL",
            type: params.type,
            recipient: params.email.to,
            status: "FAILED",
            error: error instanceof Error ? error.message : String(error),
            bookingId: params.bookingId,
            membershipId: params.membershipId,
            waitlistEntryId: params.waitlistEntryId,
          },
        })
        .catch(() => {});
    }
  }

  if (params.whatsapp) {
    try {
      if (!isWhatsAppConfigured()) {
        await db.notificationLog.create({
          data: {
            studioId: params.studioId,
            channel: "WHATSAPP",
            type: params.type,
            recipient: params.whatsapp.to,
            status: "SKIPPED_NOT_CONFIGURED",
            bookingId: params.bookingId,
            membershipId: params.membershipId,
            waitlistEntryId: params.waitlistEntryId,
          },
        });
      } else {
        await sendWhatsAppText(params.whatsapp.to, params.whatsapp.text);
        await db.notificationLog.create({
          data: {
            studioId: params.studioId,
            channel: "WHATSAPP",
            type: params.type,
            recipient: params.whatsapp.to,
            status: "SENT",
            bookingId: params.bookingId,
            membershipId: params.membershipId,
            waitlistEntryId: params.waitlistEntryId,
          },
        });
      }
    } catch (error) {
      await db.notificationLog
        .create({
          data: {
            studioId: params.studioId,
            channel: "WHATSAPP",
            type: params.type,
            recipient: params.whatsapp.to,
            status: "FAILED",
            error: error instanceof Error ? error.message : String(error),
            bookingId: params.bookingId,
            membershipId: params.membershipId,
            waitlistEntryId: params.waitlistEntryId,
          },
        })
        .catch(() => {});
    }
  }
}

async function alreadyNotifiedForBooking(bookingId: string, type: NotificationType) {
  const existing = await db.notificationLog.findFirst({
    where: { bookingId, type, status: "SENT" },
  });
  return !!existing;
}

async function alreadyNotifiedForMembership(membershipId: string, type: NotificationType) {
  const existing = await db.notificationLog.findFirst({
    where: { membershipId, type, status: "SENT" },
  });
  return !!existing;
}

function studioNotificationNumber() {
  return process.env.WHATSAPP_STUDIO_NOTIFICATION_NUMBER || studioContent.whatsappNumber;
}

export async function notifyBookingConfirmed(bookingId: string) {
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: bookingId },
    include: { user: true, classOccurrence: { include: { discipline: true, teacher: true } } },
  });

  const dateLabel = formatDate(booking.classOccurrence.startAt);
  const timeLabel = formatTime(booking.classOccurrence.startAt);

  await sendAndLog({
    studioId: booking.studioId,
    type: "BOOKING_CONFIRMED",
    bookingId: booking.id,
    email: {
      to: booking.user.email,
      subject: "Tu clase está confirmada — Mady Pilates",
      html: bookingConfirmedEmail({
        studentName: booking.user.firstName,
        disciplineName: booking.classOccurrence.discipline.name,
        teacherName: booking.classOccurrence.teacher.firstName,
        dateLabel,
        timeLabel,
      }),
    },
  });

  const studio = await db.studio.findUnique({ where: { id: booking.studioId } });

  await sendAndLog({
    studioId: booking.studioId,
    type: "STUDIO_NEW_BOOKING",
    bookingId: booking.id,
    whatsapp: {
      to: studioNotificationNumber(),
      text: `Nueva reserva: ${booking.user.firstName} ${booking.user.lastName} (${booking.user.phone ?? "sin tel"}) — ${booking.classOccurrence.discipline.name} el ${dateLabel} ${timeLabel}.${booking.notes ? ` Obs: ${booking.notes}` : ""}`,
    },
    // Canal redundante mientras la API de WhatsApp no esté aprobada por Meta.
    email: studio?.email
      ? {
          to: studio.email,
          subject: `Nueva reserva — ${booking.user.firstName} ${booking.user.lastName}`,
          html: studioNewBookingEmail({
            studentName: `${booking.user.firstName} ${booking.user.lastName}`,
            studentPhone: booking.user.phone ?? "",
            disciplineName: booking.classOccurrence.discipline.name,
            dateLabel,
            timeLabel,
            notes: booking.notes ?? undefined,
          }),
        }
      : undefined,
  });

  // Aviso aparte a la profesora dueña de la clase (distinto del aviso
  // general al estudio) — así le queda agendado a ella específicamente,
  // no solo visible si entra a mirar su panel.
  const teacher = booking.classOccurrence.teacher;
  await sendAndLog({
    studioId: booking.studioId,
    type: "TEACHER_NEW_BOOKING",
    bookingId: booking.id,
    email: {
      to: teacher.email,
      subject: `Nueva reserva en tu clase — ${dateLabel} ${timeLabel}`,
      html: teacherNewBookingEmail({
        teacherName: teacher.firstName,
        studentName: `${booking.user.firstName} ${booking.user.lastName}`,
        studentPhone: booking.user.phone ?? "",
        disciplineName: booking.classOccurrence.discipline.name,
        dateLabel,
        timeLabel,
        notes: booking.notes ?? undefined,
      }),
    },
  });
}

export async function notifyBookingCancelled(bookingId: string) {
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: bookingId },
    include: { user: true, classOccurrence: { include: { discipline: true, teacher: true } } },
  });

  const dateLabel = formatDate(booking.classOccurrence.startAt);
  const timeLabel = formatTime(booking.classOccurrence.startAt);

  await sendAndLog({
    studioId: booking.studioId,
    type: "BOOKING_CANCELLED",
    bookingId: booking.id,
    email: {
      to: booking.user.email,
      subject: "Reserva cancelada — Mady Pilates",
      html: bookingCancelledEmail({
        studentName: booking.user.firstName,
        disciplineName: booking.classOccurrence.discipline.name,
        dateLabel,
        timeLabel,
      }),
    },
    whatsapp: {
      to: studioNotificationNumber(),
      text: `Cancelación: ${booking.user.firstName} ${booking.user.lastName} canceló ${booking.classOccurrence.discipline.name} el ${dateLabel} ${timeLabel}.`,
    },
  });

  const teacher = booking.classOccurrence.teacher;
  await sendAndLog({
    studioId: booking.studioId,
    type: "TEACHER_BOOKING_CANCELLED",
    bookingId: booking.id,
    email: {
      to: teacher.email,
      subject: `Se liberó un lugar — ${dateLabel} ${timeLabel}`,
      html: teacherBookingCancelledEmail({
        teacherName: teacher.firstName,
        studentName: `${booking.user.firstName} ${booking.user.lastName}`,
        disciplineName: booking.classOccurrence.discipline.name,
        dateLabel,
        timeLabel,
        reason: "cancelled",
      }),
    },
  });
}

export async function notifyBookingRescheduled(newBookingId: string) {
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: newBookingId },
    include: {
      user: true,
      classOccurrence: { include: { discipline: true, teacher: true } },
      rescheduledFrom: {
        include: { classOccurrence: { include: { discipline: true, teacher: true } } },
      },
    },
  });

  const dateLabel = formatDate(booking.classOccurrence.startAt);
  const timeLabel = formatTime(booking.classOccurrence.startAt);

  await sendAndLog({
    studioId: booking.studioId,
    type: "BOOKING_RESCHEDULED",
    bookingId: booking.id,
    email: {
      to: booking.user.email,
      subject: "Reserva reprogramada — Mady Pilates",
      html: bookingRescheduledEmail({
        studentName: booking.user.firstName,
        disciplineName: booking.classOccurrence.discipline.name,
        dateLabel,
        timeLabel,
      }),
    },
    whatsapp: {
      to: studioNotificationNumber(),
      text: `Reprogramación: ${booking.user.firstName} ${booking.user.lastName} pasó a ${booking.classOccurrence.discipline.name} el ${dateLabel} ${timeLabel}.`,
    },
  });

  // Aviso a la profesora nueva (gana una alumna) y, si corresponde, a la
  // profesora vieja (pierde una alumna) — pueden ser la misma persona si
  // la alumna solo cambió de horario con la misma profesora.
  const newTeacher = booking.classOccurrence.teacher;
  await sendAndLog({
    studioId: booking.studioId,
    type: "TEACHER_NEW_BOOKING",
    bookingId: booking.id,
    email: {
      to: newTeacher.email,
      subject: `Nueva reserva en tu clase — ${dateLabel} ${timeLabel}`,
      html: teacherNewBookingEmail({
        teacherName: newTeacher.firstName,
        studentName: `${booking.user.firstName} ${booking.user.lastName}`,
        studentPhone: booking.user.phone ?? "",
        disciplineName: booking.classOccurrence.discipline.name,
        dateLabel,
        timeLabel,
        notes: booking.notes ?? undefined,
      }),
    },
  });

  const oldBooking = booking.rescheduledFrom;
  if (oldBooking) {
    const oldTeacher = oldBooking.classOccurrence.teacher;
    const oldDateLabel = formatDate(oldBooking.classOccurrence.startAt);
    const oldTimeLabel = formatTime(oldBooking.classOccurrence.startAt);

    await sendAndLog({
      studioId: booking.studioId,
      type: "TEACHER_BOOKING_CANCELLED",
      bookingId: oldBooking.id,
      email: {
        to: oldTeacher.email,
        subject: `Se liberó un lugar — ${oldDateLabel} ${oldTimeLabel}`,
        html: teacherBookingCancelledEmail({
          teacherName: oldTeacher.firstName,
          studentName: `${booking.user.firstName} ${booking.user.lastName}`,
          disciplineName: oldBooking.classOccurrence.discipline.name,
          dateLabel: oldDateLabel,
          timeLabel: oldTimeLabel,
          reason: "rescheduled",
        }),
      },
    });
  }
}

export async function notifyWaitlistOffer(waitlistEntryId: string) {
  const entry = await db.waitlistEntry.findUniqueOrThrow({
    where: { id: waitlistEntryId },
    include: { user: true, classOccurrence: { include: { discipline: true } } },
  });
  if (!entry.offerExpiresAt) return;

  await sendAndLog({
    studioId: entry.studioId,
    type: "WAITLIST_OFFER",
    waitlistEntryId: entry.id,
    email: {
      to: entry.user.email,
      subject: "¡Se liberó un lugar! — Mady Pilates",
      html: waitlistOfferEmail({
        studentName: entry.user.firstName,
        disciplineName: entry.classOccurrence.discipline.name,
        dateLabel: formatDate(entry.classOccurrence.startAt),
        timeLabel: formatTime(entry.classOccurrence.startAt),
        expiresLabel: format(toZonedTime(entry.offerExpiresAt, STUDIO_TIMEZONE), "HH:mm"),
      }),
    },
  });
}

export async function notifyMembershipExpiring(membershipId: string) {
  const membership = await db.membership.findUniqueOrThrow({
    where: { id: membershipId },
    include: { user: true, plan: true },
  });

  if (await alreadyNotifiedForMembership(membershipId, "MEMBERSHIP_EXPIRING")) return;

  await sendAndLog({
    studioId: membership.studioId,
    type: "MEMBERSHIP_EXPIRING",
    membershipId: membership.id,
    email: {
      to: membership.user.email,
      subject: "Tu plan está por vencer — Mady Pilates",
      html: membershipExpiringEmail({
        studentName: membership.user.firstName,
        planName: membership.plan.name,
        expiresLabel: format(membership.endDate, "d 'de' MMMM", { locale: es }),
      }),
    },
  });
}

// Recordatorios de clase (24hs y 2hs antes). Idempotente vía NotificationLog:
// si ya se envió ese tipo de recordatorio para esa reserva, lo saltea.
export async function sendClassReminders(now: Date = new Date()) {
  const windows: { type: NotificationType; hoursBefore: number; toleranceMinutes: number }[] = [
    { type: "CLASS_REMINDER_24H", hoursBefore: 24, toleranceMinutes: 30 },
    { type: "CLASS_REMINDER_2H", hoursBefore: 2, toleranceMinutes: 15 },
  ];

  let sent = 0;

  for (const window of windows) {
    const targetTime = new Date(now.getTime() + window.hoursBefore * 60 * 60 * 1000);
    const from = new Date(targetTime.getTime() - window.toleranceMinutes * 60 * 1000);
    const to = new Date(targetTime.getTime() + window.toleranceMinutes * 60 * 1000);

    const bookings = await db.booking.findMany({
      where: {
        status: "CONFIRMED",
        classOccurrence: { status: "SCHEDULED", startAt: { gte: from, lte: to } },
      },
      include: { user: true, classOccurrence: { include: { discipline: true } } },
    });

    for (const booking of bookings) {
      if (await alreadyNotifiedForBooking(booking.id, window.type)) continue;

      await sendAndLog({
        studioId: booking.studioId,
        type: window.type,
        bookingId: booking.id,
        email: {
          to: booking.user.email,
          subject: "Recordatorio de clase — Mady Pilates",
          html: classReminderEmail({
            studentName: booking.user.firstName,
            disciplineName: booking.classOccurrence.discipline.name,
            dateLabel: formatDate(booking.classOccurrence.startAt),
            timeLabel: formatTime(booking.classOccurrence.startAt),
            hoursBefore: window.hoursBefore,
          }),
        },
      });
      sent++;
    }
  }

  return { sent };
}

// Avisos de vencimiento de membresía (7 días y 1 día antes). Idempotente:
// un solo aviso por membresía (no distingue 7 vs 1 día — alcanza con
// avisar una vez que está por vencer).
export async function sendMembershipExpiryReminders(now: Date = new Date()) {
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const memberships = await db.membership.findMany({
    where: { status: "ACTIVE", endDate: { gte: now, lte: in7Days } },
  });

  let sent = 0;
  for (const membership of memberships) {
    if (await alreadyNotifiedForMembership(membership.id, "MEMBERSHIP_EXPIRING")) continue;
    await notifyMembershipExpiring(membership.id);
    sent++;
  }

  return { sent };
}
