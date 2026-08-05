import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { WEEKDAY_LABELS } from "@/lib/weekdays";

export const metadata: Metadata = { title: "Horarios" };

export default async function HorariosPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const templates = await db.classTemplate.findMany({
    include: { discipline: true, teacher: true, location: true },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Horarios recurrentes</h2>
        <LinkButton href="/admin/horarios/nuevo" size="md">
          Nuevo horario
        </LinkButton>
      </div>

      {templates.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no hay horarios cargados.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {templates.map((template) => (
            <li key={template.id}>
              <Link
                href={`/admin/horarios/${template.id}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 hover:bg-muted"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {WEEKDAY_LABELS[template.dayOfWeek]} {template.startTime} ·{" "}
                    {template.discipline.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {template.teacher.firstName} {template.teacher.lastName} ·{" "}
                    {template.location.name} · Cupo {template.capacity}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    template.active
                      ? "bg-primary/10 text-primary"
                      : "bg-destructive/10 text-destructive"
                  )}
                >
                  {template.active ? "Activo" : "Inactivo"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
