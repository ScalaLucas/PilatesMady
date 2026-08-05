import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";
import { Button } from "@/components/ui/Button";
import { TemplateForm } from "../TemplateForm";
import { toggleTemplateActiveAction, updateTemplateAction } from "../actions";

export const metadata: Metadata = { title: "Editar horario" };

export default async function EditarHorarioPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const template = await db.classTemplate.findUnique({ where: { id: templateId } });
  if (!template) {
    notFound();
  }

  const studio = await getDefaultStudio();
  const [disciplines, teachers, locations] = await Promise.all([
    db.discipline.findMany({ where: { studioId: studio.id }, orderBy: { name: "asc" } }),
    db.user.findMany({ where: { role: "PROFESOR", active: true }, orderBy: { firstName: "asc" } }),
    db.location.findMany({ where: { studioId: studio.id }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/horarios" className="text-sm text-muted-foreground hover:text-foreground">
            ← Volver a horarios
          </Link>
          <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">
            Editar horario
          </h2>
        </div>
        <form action={toggleTemplateActiveAction}>
          <input type="hidden" name="templateId" value={template.id} />
          <input type="hidden" name="nextActive" value={String(!template.active)} />
          <Button type="submit" variant={template.active ? "secondary" : "primary"} size="md">
            {template.active ? "Desactivar" : "Reactivar"}
          </Button>
        </form>
      </div>

      <TemplateForm
        action={updateTemplateAction}
        templateId={template.id}
        isEdit
        disciplines={disciplines}
        teachers={teachers.map((t) => ({ id: t.id, name: `${t.firstName} ${t.lastName}` }))}
        locations={locations}
        defaultValues={{
          disciplineId: template.disciplineId,
          teacherId: template.teacherId,
          locationId: template.locationId,
          dayOfWeek: template.dayOfWeek,
          startTime: template.startTime,
          durationMinutes: template.durationMinutes,
          capacity: template.capacity,
        }}
      />
    </div>
  );
}
