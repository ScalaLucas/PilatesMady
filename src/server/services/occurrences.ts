import { addDays, format, isBefore, startOfDay } from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";

function buildOccurrenceWindow(date: Date, startTime: string, durationMinutes: number) {
  const dateStr = format(date, "yyyy-MM-dd");
  const startAt = fromZonedTime(`${dateStr}T${startTime}:00`, STUDIO_TIMEZONE);
  const endAt = new Date(startAt.getTime() + durationMinutes * 60_000);
  return { startAt, endAt };
}

// Genera las ClassOccurrence concretas de cada ClassTemplate activo entre
// `from` y `to` (inclusive). Idempotente: si la ocurrencia de ese template
// en esa fecha ya existe, la saltea en vez de duplicarla. Pensado para
// correr desde el seed y, más adelante (Etapa 7), desde un cron semanal.
export async function generateOccurrences(from: Date, to: Date) {
  const templates = await db.classTemplate.findMany({ where: { active: true } });
  let created = 0;

  // Se itera sobre la representación "zonificada" (los getters locales
  // muestran la hora de Buenos Aires sin importar el timezone del server),
  // así dayOfWeek/formato de fecha quedan correctos en cualquier hosting.
  const zonedFrom = startOfDay(toZonedTime(from, STUDIO_TIMEZONE));
  const zonedTo = toZonedTime(to, STUDIO_TIMEZONE);

  for (let day = zonedFrom; !isBefore(zonedTo, day); day = addDays(day, 1)) {
    const dayOfWeek = day.getDay();
    const templatesForDay = templates.filter((t) => t.dayOfWeek === dayOfWeek);

    for (const template of templatesForDay) {
      const { startAt, endAt } = buildOccurrenceWindow(
        day,
        template.startTime,
        template.durationMinutes
      );

      const existing = await db.classOccurrence.findFirst({
        where: { classTemplateId: template.id, startAt },
      });
      if (existing) continue;

      await db.classOccurrence.create({
        data: {
          studioId: template.studioId,
          classTemplateId: template.id,
          disciplineId: template.disciplineId,
          teacherId: template.teacherId,
          locationId: template.locationId,
          startAt,
          endAt,
          capacity: template.capacity,
        },
      });
      created++;
    }
  }

  return { created };
}

// Cancela una clase puntual (ej. la profesora se enfermó) y cancela también
// las reservas confirmadas de esa clase. El aviso a las alumnas por
// WhatsApp/email se conecta en la Etapa 7 — por ahora lo ven en /mi-cuenta.
export async function cancelOccurrence(occurrenceId: string) {
  return db.$transaction(async (tx) => {
    await tx.classOccurrence.update({
      where: { id: occurrenceId },
      data: { status: "CANCELLED" },
    });

    await tx.booking.updateMany({
      where: { classOccurrenceId: occurrenceId, status: "CONFIRMED" },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });

    await tx.waitlistEntry.updateMany({
      where: { classOccurrenceId: occurrenceId, status: { in: ["WAITING", "OFFERED"] } },
      data: { status: "EXPIRED" },
    });
  });
}
