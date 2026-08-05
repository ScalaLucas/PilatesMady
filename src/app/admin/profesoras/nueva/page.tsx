import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { TeacherForm } from "../TeacherForm";
import { createTeacherAction } from "../actions";

export const metadata: Metadata = { title: "Nueva profesora" };

export default async function NuevaProfesoraPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/profesoras" className="text-sm text-muted-foreground hover:text-foreground">
          ← Volver a profesoras
        </Link>
        <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">Nueva profesora</h2>
      </div>
      <TeacherForm action={createTeacherAction} />
    </div>
  );
}
