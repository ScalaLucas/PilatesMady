import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { addDays } from "date-fns";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { listUpcomingOccurrences } from "@/server/services/booking";
import { studioStartOfDay } from "@/lib/timezone";
import { RescheduleOptions } from "./RescheduleOptions";

export const metadata: Metadata = { title: "Reprogramar clase" };

const BOOKING_HORIZON_DAYS = 21;

export default async function ReprogramarPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const session = await auth();
  if (session?.user?.role !== "ALUMNO") {
    redirect("/login");
  }

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { classOccurrence: true },
  });

  if (!booking || booking.userId !== session.user.id) {
    notFound();
  }
  if (booking.status !== "CONFIRMED") {
    redirect("/mi-cuenta");
  }

  const from = studioStartOfDay();
  const to = addDays(from, BOOKING_HORIZON_DAYS);

  const options = await listUpcomingOccurrences({
    disciplineId: booking.classOccurrence.disciplineId,
    teacherId: booking.classOccurrence.teacherId,
    locationId: booking.classOccurrence.locationId,
    excludeOccurrenceId: booking.classOccurrence.id,
    from,
    to,
  });

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-16">
      <div>
        <Link href="/mi-cuenta" className="text-sm text-muted-foreground hover:text-foreground">
          ← Volver a mi cuenta
        </Link>
        <h1 className="font-display mt-2 text-2xl font-semibold text-foreground">
          Elegí un nuevo horario
        </h1>
        <p className="text-sm text-muted-foreground">
          Tu reserva actual se cancela automáticamente al confirmar el nuevo horario.
        </p>
      </div>

      <RescheduleOptions
        bookingId={booking.id}
        options={options.map((o) => ({
          id: o.id,
          startAt: o.startAt.toISOString(),
          endAt: o.endAt.toISOString(),
          spotsLeft: o.spotsLeft,
        }))}
      />
    </main>
  );
}
