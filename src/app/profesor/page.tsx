import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { getValidatedSession } from "@/lib/auth-helpers";
import { STUDIO_TIMEZONE, studioStartOfDay } from "@/lib/timezone";
import { getPendingAttendanceOccurrences, getTeacherOccurrences } from "@/server/services/attendance";

export const metadata: Metadata = { title: "Panel de profesora" };

const AGENDA_DAYS_AHEAD = 14;

function formatOccurrence(startAt: Date, endAt: Date) {
  const start = toZonedTime(startAt, STUDIO_TIMEZONE);
  const end = toZonedTime(endAt, STUDIO_TIMEZONE);
  return `${format(start, "EEEE d 'de' MMMM", { locale: es })} · ${format(start, "HH:mm")} a ${format(end, "HH:mm")}`;
}

export default async function ProfesorPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "PROFESOR") {
    redirect("/login");
  }

  const from = studioStartOfDay();
  const to = addDays(from, AGENDA_DAYS_AHEAD);

  const [upcoming, pending] = await Promise.all([
    getTeacherOccurrences({ teacherId: session.user.id, from, to }),
    getPendingAttendanceOccurrences(session.user.id),
  ]);

  return (
    <div className="flex flex-col gap-10">
      {pending.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">Pendientes de marcar asistencia</h2>
          <ul className="flex flex-col gap-3">
            {pending.map((occurrence) => (
              <li key={occurrence.id}>
                <Link
                  href={`/profesor/clase/${occurrence.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-accent/40 bg-accent/10 px-5 py-4 hover:bg-accent/15"
                >
                  <div>
                    <p className="font-medium text-foreground">{occurrence.discipline.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatOccurrence(occurrence.startAt, occurrence.endAt)}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-accent-foreground">
                    {occurrence.confirmedCount} alumnas
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Tu agenda</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tenés clases programadas.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {upcoming.map((occurrence) => (
              <li key={occurrence.id}>
                <Link
                  href={`/profesor/clase/${occurrence.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 hover:bg-muted"
                >
                  <div>
                    <p className="font-medium text-foreground">{occurrence.discipline.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatOccurrence(occurrence.startAt, occurrence.endAt)} ·{" "}
                      {occurrence.location.name}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">
                    {occurrence.confirmedCount} / {occurrence.capacity} alumnas
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
