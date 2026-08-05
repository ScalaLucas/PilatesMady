import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { getValidatedSession } from "@/lib/auth-helpers";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { AttendanceError, getOccurrenceRoster } from "@/server/services/attendance";
import { AttendanceRow } from "./AttendanceRow";

export const metadata: Metadata = { title: "Detalle de clase" };

export default async function ClaseDetailPage({
  params,
}: {
  params: Promise<{ occurrenceId: string }>;
}) {
  const { occurrenceId } = await params;
  const session = await getValidatedSession();
  if (session?.user?.role !== "PROFESOR") {
    redirect("/login");
  }

  let roster;
  try {
    roster = await getOccurrenceRoster(occurrenceId, session.user.id);
  } catch (error) {
    if (error instanceof AttendanceError) {
      redirect("/profesor");
    }
    throw error;
  }

  const { occurrence, bookings } = roster;
  const start = toZonedTime(occurrence.startAt, STUDIO_TIMEZONE);
  const end = toZonedTime(occurrence.endAt, STUDIO_TIMEZONE);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <Link href="/profesor" className="text-sm text-muted-foreground hover:text-foreground">
          ← Volver a la agenda
        </Link>
        <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">
          {occurrence.discipline.name}
        </h2>
        <p className="text-sm text-muted-foreground">
          {format(start, "EEEE d 'de' MMMM", { locale: es })} · {format(start, "HH:mm")} a{" "}
          {format(end, "HH:mm")} · {occurrence.location.name}
        </p>
        <p className="mt-1 text-sm font-medium text-foreground">
          {bookings.length} / {occurrence.capacity} alumnas
        </p>
      </div>

      {bookings.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no hay reservas para esta clase.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {bookings.map((booking) => (
            <AttendanceRow
              key={booking.id}
              occurrenceId={occurrence.id}
              bookingId={booking.id}
              studentName={`${booking.user.firstName} ${booking.user.lastName}`}
              studentPhone={booking.user.phone}
              currentStatus={booking.attendance?.status ?? null}
              currentNotes={booking.attendance?.notes ?? null}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
