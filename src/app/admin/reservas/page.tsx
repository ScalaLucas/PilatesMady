import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { LinkButton } from "@/components/ui/Button";
import type { BookingStatus } from "@/generated/prisma/client";

export const metadata: Metadata = { title: "Reservas" };

const STATUS_OPTIONS: { value: BookingStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "CONFIRMED", label: "Confirmadas" },
  { value: "CANCELLED", label: "Canceladas" },
  { value: "RESCHEDULED", label: "Reprogramadas" },
  { value: "COMPLETED", label: "Asistió" },
  { value: "NO_SHOW", label: "Ausente" },
];

export default async function ReservasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const { status } = await searchParams;
  const statusFilter = status && status !== "ALL" ? (status as BookingStatus) : undefined;

  const bookings = await db.booking.findMany({
    where: statusFilter ? { status: statusFilter } : {},
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      classOccurrence: { include: { discipline: true, teacher: true } },
    },
    orderBy: { classOccurrence: { startAt: "desc" } },
    take: 200,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-foreground">Reservas</h2>
        <div className="flex items-center gap-3">
          <form className="flex gap-2">
            <select
              name="status"
              defaultValue={status ?? "ALL"}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Filtrar
            </button>
          </form>
          <LinkButton
            href={`/admin/reservas/exportar${statusFilter ? `?status=${statusFilter}` : ""}`}
            variant="secondary"
            size="md"
          >
            Exportar CSV
          </LinkButton>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Alumna</th>
              <th className="px-4 py-3">Clase</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Profesora</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {bookings.map((booking) => {
              const start = toZonedTime(booking.classOccurrence.startAt, STUDIO_TIMEZONE);
              return (
                <tr key={booking.id} className="bg-card">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">
                      {booking.user.firstName} {booking.user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{booking.user.email}</p>
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {booking.classOccurrence.discipline.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {format(start, "d MMM yyyy, HH:mm", { locale: es })}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {booking.classOccurrence.teacher.firstName}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold",
                        booking.status === "CONFIRMED"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted-foreground/10 text-muted-foreground"
                      )}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {bookings.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">No hay reservas.</p>
        ) : null}
      </div>
    </div>
  );
}
