import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/generated/prisma/client";

export const metadata: Metadata = { title: "Mi historial" };

const STATUS_LABEL: Record<BookingStatus, string> = {
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  RESCHEDULED: "Reprogramada",
  COMPLETED: "Asistió",
  NO_SHOW: "Ausente",
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  CONFIRMED: "bg-primary/10 text-primary",
  CANCELLED: "bg-destructive/10 text-destructive",
  RESCHEDULED: "bg-accent/15 text-accent-foreground",
  COMPLETED: "bg-primary/10 text-primary",
  NO_SHOW: "bg-destructive/10 text-destructive",
};

export default async function HistorialPage() {
  const session = await auth();
  if (session?.user?.role !== "ALUMNO") {
    redirect("/login");
  }

  const pastBookings = await db.booking.findMany({
    where: {
      userId: session.user.id,
      OR: [
        { classOccurrence: { startAt: { lt: new Date() } } },
        { status: { in: ["CANCELLED", "RESCHEDULED"] } },
      ],
    },
    include: { classOccurrence: { include: { discipline: true, teacher: true } } },
    orderBy: { classOccurrence: { startAt: "desc" } },
  });

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold text-foreground">Historial de clases</h2>

      {pastBookings.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no tenés clases en tu historial.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {pastBookings.map((booking) => {
            const start = toZonedTime(booking.classOccurrence.startAt, STUDIO_TIMEZONE);
            return (
              <li
                key={booking.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {booking.classOccurrence.discipline.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(start, "EEEE d 'de' MMMM, HH:mm", { locale: es })} · con{" "}
                    {booking.classOccurrence.teacher.firstName}{" "}
                    {booking.classOccurrence.teacher.lastName}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                    STATUS_STYLE[booking.status]
                  )}
                >
                  {STATUS_LABEL[booking.status]}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
