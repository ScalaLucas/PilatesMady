import { StatTile } from "@/components/admin/StatTile";
import { Meter } from "@/components/admin/Meter";
import { RevenueTrendChart } from "@/components/admin/charts/RevenueTrendChart";
import { MonthlyBarChart } from "@/components/admin/charts/MonthlyBarChart";
import { CategoryBarChart } from "@/components/admin/charts/CategoryBarChart";
import { ChartDataTable } from "@/components/admin/charts/ChartDataTable";
import {
  getAverageAttendanceRate,
  getCancellationRate,
  getMonthlyRevenue,
  getNewStudentsByMonth,
  getOccupancyRate,
  getRevenueByPlan,
  getTeacherDemand,
} from "@/server/services/metrics";

export const dynamic = "force-dynamic";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export default async function MetricasPage() {
  const [
    monthlyRevenue,
    revenueByPlan,
    newStudentsByMonth,
    teacherDemand,
    occupancyRate,
    cancellationRate,
    attendanceRate,
  ] = await Promise.all([
    getMonthlyRevenue(),
    getRevenueByPlan(),
    getNewStudentsByMonth(),
    getTeacherDemand(),
    getOccupancyRate(),
    getCancellationRate(),
    getAverageAttendanceRate(),
  ]);

  const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.total, 0);
  const totalNewStudents = newStudentsByMonth.reduce((sum, m) => sum + m.total, 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-foreground">Métricas</h2>
        <p className="text-sm text-muted-foreground">
          Datos reales de los últimos 6 meses y de los próximos 30 días de clases.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Ingresos (6 meses)"
          value={currencyFormatter.format(totalRevenue)}
          hint="Pagos aprobados"
        />
        <StatTile label="Alumnas nuevas (6 meses)" value={totalNewStudents} />
        <Meter label="Ocupación (30 días)" percent={occupancyRate} />
        <Meter label="Cancelaciones" percent={cancellationRate} />
      </div>

      {attendanceRate !== null ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Meter label="Asistencia promedio" percent={attendanceRate} />
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Ingresos por mes
          </h3>
          <RevenueTrendChart data={monthlyRevenue} />
          <ChartDataTable
            columns={["Mes", "Ingresos"]}
            rows={monthlyRevenue.map((m) => ({
              label: m.label,
              value: currencyFormatter.format(m.total),
            }))}
          />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Alumnas nuevas por mes
          </h3>
          <MonthlyBarChart data={newStudentsByMonth} />
          <ChartDataTable
            columns={["Mes", "Alumnas nuevas"]}
            rows={newStudentsByMonth.map((m) => ({ label: m.label, value: String(m.total) }))}
          />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Ingresos por plan
          </h3>
          {revenueByPlan.length > 0 ? (
            <>
              <CategoryBarChart
                data={revenueByPlan}
                valueFormatter={(v) => currencyFormatter.format(v)}
              />
              <ChartDataTable
                columns={["Plan", "Ingresos"]}
                rows={revenueByPlan.map((p) => ({
                  label: p.name,
                  value: currencyFormatter.format(p.total),
                }))}
              />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Todavía no hay pagos aprobados.</p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Profesoras con más demanda
          </h3>
          {teacherDemand.length > 0 ? (
            <>
              <CategoryBarChart data={teacherDemand} />
              <ChartDataTable
                columns={["Profesora", "Reservas confirmadas"]}
                rows={teacherDemand.map((t) => ({ label: t.name, value: String(t.total) }))}
              />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Todavía no hay reservas confirmadas.</p>
          )}
        </div>
      </div>
    </div>
  );
}
