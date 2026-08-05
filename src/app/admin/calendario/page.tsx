import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE, studioStartOfDay } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { CancelOccurrenceButton } from "./CancelOccurrenceButton";

export const metadata: Metadata = { title: "Calendario" };

const CALENDAR_DAYS_AHEAD = 14;

export default async function CalendarioPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const from = studioStartOfDay();
  const to = addDays(from, CALENDAR_DAYS_AHEAD);

  const occurrences = await db.classOccurrence.findMany({
    where: { startAt: { gte: from, lt: to } },
    include: {
      discipline: true,
      teacher: true,
      location: true,
      _count: { select: { bookings: { where: { status: "CONFIRMED" } } } },
    },
    orderBy: { startAt: "asc" },
  });

  const byDay = new Map<string, typeof occurrences>();
  for (const occurrence of occurrences) {
    const dayKey = format(toZonedTime(occurrence.startAt, STUDIO_TIMEZONE), "yyyy-MM-dd");
    if (!byDay.has(dayKey)) byDay.set(dayKey, []);
    byDay.get(dayKey)!.push(occurrence);
  }

  return (
    <div className="flex flex-col gap-8">
      <h2 className="text-lg font-semibold text-foreground">
        Calendario — próximos {CALENDAR_DAYS_AHEAD} días
      </h2>

      {Array.from(byDay.entries()).map(([dayKey, dayOccurrences]) => (
        <section key={dayKey} className="flex flex-col gap-3">
          <h3 className="font-display text-lg font-semibold capitalize text-foreground">
            {format(new Date(`${dayKey}T00:00:00`), "EEEE d 'de' MMMM", { locale: es })}
          </h3>
          <ul className="flex flex-col gap-2">
            {dayOccurrences.map((occurrence) => {
              const start = toZonedTime(occurrence.startAt, STUDIO_TIMEZONE);
              const end = toZonedTime(occurrence.endAt, STUDIO_TIMEZONE);
              const isCancelled = occurrence.status === "CANCELLED";
              return (
                <li
                  key={occurrence.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4",
                    isCancelled ? "border-border bg-muted/50" : "border-border bg-card"
                  )}
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {format(start, "HH:mm")} a {format(end, "HH:mm")} · {occurrence.discipline.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {occurrence.teacher.firstName} {occurrence.teacher.lastName} ·{" "}
                      {occurrence.location.name} · {occurrence._count.bookings} /{" "}
                      {occurrence.capacity} alumnas
                    </p>
                  </div>
                  {isCancelled ? (
                    <span className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                      Cancelada
                    </span>
                  ) : (
                    <CancelOccurrenceButton occurrenceId={occurrence.id} />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
