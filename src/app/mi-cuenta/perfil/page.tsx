import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProfileForm } from "./ProfileForm";
import { PasswordForm } from "./PasswordForm";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function PerfilPage() {
  const session = await auth();
  if (session?.user?.role !== "ALUMNO") {
    redirect("/login");
  }

  const user = await db.user.findUniqueOrThrow({ where: { id: session.user.id } });

  return (
    <div className="flex max-w-lg flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Mis datos</h2>
        <ProfileForm
          firstName={user.firstName}
          lastName={user.lastName}
          phone={user.phone ?? ""}
          email={user.email}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Contraseña</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
