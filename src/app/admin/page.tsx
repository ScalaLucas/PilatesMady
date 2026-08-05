import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { addDays } from "date-fns";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { studioStartOfDay } from "@/lib/timezone";

export const metadata: Metadata = { title: "Panel administrador" };

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card px-5 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-display text-3xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

export default async function AdminPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const todayStart = studioStartOfDay();
  const todayEnd = addDays(todayStart, 1);
  const weekEnd = addDays(todayStart, 7);

  const [
    activeStudents,
    activeTeachers,
    classesToday,
    bookingsThisWeek,
    pendingWaitlist,
    expiringMemberships,
  ] = await Promise.all([
    db.user.count({ where: { role: "ALUMNO", active: true } }),
    db.user.count({ where: { role: "PROFESOR", active: true } }),
    db.classOccurrence.count({
      where: { status: "SCHEDULED", startAt: { gte: todayStart, lt: todayEnd } },
    }),
    db.booking.count({
      where: {
        status: "CONFIRMED",
        classOccurrence: { startAt: { gte: todayStart, lt: weekEnd } },
      },
    }),
    db.waitlistEntry.count({ where: { status: "WAITING" } }),
    db.membership.count({
      where: { status: "ACTIVE", endDate: { gte: todayStart, lte: weekEnd } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Alumnas activas" value={activeStudents} />
        <StatCard label="Profesoras activas" value={activeTeachers} />
        <StatCard label="Clases hoy" value={classesToday} />
        <StatCard label="Reservas esta semana" value={bookingsThisWeek} />
        <StatCard label="En lista de espera" value={pendingWaitlist} />
        <StatCard label="Membresías por vencer (7 días)" value={expiringMemberships} />
      </div>
      <p className="text-sm text-muted-foreground">
        Para gráficos de ingresos, ocupación y demanda por profesora, mirá{" "}
        <Link href="/admin/metricas" className="font-medium text-foreground underline">
          Métricas
        </Link>
        .
      </p>
    </div>
  );
}
