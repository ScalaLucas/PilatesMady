import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";
import { TemplateForm } from "../TemplateForm";
import { createTemplateAction } from "../actions";

export const metadata: Metadata = { title: "Nuevo horario" };

export default async function NuevoHorarioPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const studio = await getDefaultStudio();
  const [disciplines, teachers, locations] = await Promise.all([
    db.discipline.findMany({ where: { studioId: studio.id }, orderBy: { name: "asc" } }),
    db.user.findMany({ where: { role: "PROFESOR", active: true }, orderBy: { firstName: "asc" } }),
    db.location.findMany({ where: { studioId: studio.id }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/horarios" className="text-sm text-muted-foreground hover:text-foreground">
          ← Volver a horarios
        </Link>
        <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">Nuevo horario</h2>
      </div>
      <TemplateForm
        action={createTemplateAction}
        disciplines={disciplines}
        teachers={teachers.map((t) => ({ id: t.id, name: `${t.firstName} ${t.lastName}` }))}
        locations={locations}
      />
    </div>
  );
}
