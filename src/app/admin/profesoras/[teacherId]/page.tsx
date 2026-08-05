import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";
import { TeacherForm } from "../TeacherForm";
import { toggleTeacherActiveAction, updateTeacherAction } from "../actions";

export const metadata: Metadata = { title: "Editar profesora" };

export default async function EditarProfesoraPage({
  params,
}: {
  params: Promise<{ teacherId: string }>;
}) {
  const { teacherId } = await params;
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const teacher = await db.user.findUnique({ where: { id: teacherId, role: "PROFESOR" } });
  if (!teacher) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/profesoras"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Volver a profesoras
          </Link>
          <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">
            {teacher.firstName} {teacher.lastName}
          </h2>
        </div>
        <form action={toggleTeacherActiveAction}>
          <input type="hidden" name="teacherId" value={teacher.id} />
          <input type="hidden" name="nextActive" value={String(!teacher.active)} />
          <Button type="submit" variant={teacher.active ? "secondary" : "primary"} size="md">
            {teacher.active ? "Desactivar" : "Reactivar"}
          </Button>
        </form>
      </div>

      <TeacherForm
        action={updateTeacherAction}
        teacherId={teacher.id}
        isEdit
        defaultValues={{
          firstName: teacher.firstName,
          lastName: teacher.lastName,
          email: teacher.email,
          phone: teacher.phone ?? "",
          specialties: teacher.specialties ?? "",
          bio: teacher.bio ?? "",
        }}
      />
    </div>
  );
}
