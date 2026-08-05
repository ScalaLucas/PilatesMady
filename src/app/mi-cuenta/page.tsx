import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { LinkButton } from "@/components/ui/Button";
import { CancelBookingButton } from "./CancelBookingButton";
import { ConfirmWaitlistButton, LeaveWaitlistButton } from "./WaitlistActions";

export const metadata: Metadata = { title: "Mi cuenta" };

function formatOccurrence(startAt: Date, endAt: Date) {
  const start = toZonedTime(startAt, STUDIO_TIMEZONE);
  const end = toZonedTime(endAt, STUDIO_TIMEZONE);
  return `${format(start, "EEEE d 'de' MMMM", { locale: es })} · ${format(start, "HH:mm")} a ${format(end, "HH:mm")}`;
}

export default async function MiCuentaPage() {
  const session = await auth();
  if (session?.user?.role !== "ALUMNO") {
    redirect("/login");
  }
  const userId = session.user.id;

  const [upcomingBookings, waitlistEntries] = await Promise.all([
    db.booking.findMany({
      where: {
        userId,
        status: "CONFIRMED",
        classOccurrence: { startAt: { gte: new Date() } },
      },
      include: { classOccurrence: { include: { discipline: true, teacher: true } } },
      orderBy: { classOccurrence: { startAt: "asc" } },
    }),
    db.waitlistEntry.findMany({
      where: { userId, status: { in: ["WAITING", "OFFERED"] } },
      include: { classOccurrence: { include: { discipline: true, teacher: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Próximas clases</h2>
          <LinkButton href="/reservar" size="md">
            Reservar clase
          </LinkButton>
        </div>

        {upcomingBookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no tenés clases reservadas.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {upcomingBookings.map((booking) => (
              <li
                key={booking.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {booking.classOccurrence.discipline.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatOccurrence(booking.classOccurrence.startAt, booking.classOccurrence.endAt)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    con {booking.classOccurrence.teacher.firstName}{" "}
                    {booking.classOccurrence.teacher.lastName}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Link
                    href={`/mi-cuenta/reprogramar/${booking.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Reprogramar
                  </Link>
                  <CancelBookingButton bookingId={booking.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {waitlistEntries.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">Lista de espera</h2>
          <ul className="flex flex-col gap-3">
            {waitlistEntries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {entry.classOccurrence.discipline.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatOccurrence(entry.classOccurrence.startAt, entry.classOccurrence.endAt)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {entry.status === "OFFERED"
                      ? "¡Se liberó un lugar! Confirmalo antes de que venza."
                      : "Esperando que se libere un lugar."}
                  </p>
                </div>
                {entry.status === "OFFERED" ? (
                  <ConfirmWaitlistButton waitlistEntryId={entry.id} />
                ) : (
                  <LeaveWaitlistButton waitlistEntryId={entry.id} />
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
