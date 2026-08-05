import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { toggleStudentActiveAction } from "./actions";

export const metadata: Metadata = { title: "Detalle de alumna" };

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const student = await db.user.findUnique({
    where: { id: studentId, role: "ALUMNO" },
    include: {
      memberships: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 },
      bookings: {
        include: { classOccurrence: { include: { discipline: true, teacher: true } } },
        orderBy: { classOccurrence: { startAt: "desc" } },
        take: 20,
      },
    },
  });

  if (!student) {
    notFound();
  }

  const membership = student.memberships[0];

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div>
        <Link href="/admin/alumnas" className="text-sm text-muted-foreground hover:text-foreground">
          ← Volver a alumnas
        </Link>
        <div className="mt-2 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-foreground">
              {student.firstName} {student.lastName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {student.email} {student.phone ? `· ${student.phone}` : ""}
            </p>
          </div>
          <form action={toggleStudentActiveAction}>
            <input type="hidden" name="studentId" value={student.id} />
            <input type="hidden" name="nextActive" value={String(!student.active)} />
            <Button type="submit" variant={student.active ? "secondary" : "primary"} size="md">
              {student.active ? "Desactivar cuenta" : "Reactivar cuenta"}
            </Button>
          </form>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-foreground">Membresía</h3>
        {membership ? (
          <div className="rounded-xl border border-border bg-card px-5 py-4">
            <p className="font-medium text-foreground">{membership.plan.name}</p>
            <p className="text-sm text-muted-foreground">
              Vence el {format(membership.endDate, "d 'de' MMMM 'de' yyyy", { locale: es })} ·{" "}
              {membership.status}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No tiene un plan cargado.</p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-foreground">Reservas recientes</h3>
        {student.bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no reservó ninguna clase.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {student.bookings.map((booking) => {
              const start = toZonedTime(booking.classOccurrence.startAt, STUDIO_TIMEZONE);
              return (
                <li
                  key={booking.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-3"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {booking.classOccurrence.discipline.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(start, "d 'de' MMMM, HH:mm", { locale: es })} · con{" "}
                      {booking.classOccurrence.teacher.firstName}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                      booking.status === "CONFIRMED"
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {booking.status}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
