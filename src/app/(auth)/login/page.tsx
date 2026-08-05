import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getRoleHomePath, getValidatedSession } from "@/lib/auth-helpers";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage() {
  const session = await getValidatedSession();
  if (session?.user) {
    redirect(getRoleHomePath(session.user.role));
  }

  return (
    <>
      <h1 className="font-display mb-6 text-center text-2xl font-semibold text-foreground">
        Iniciar sesión
      </h1>
      <LoginForm />
    </>
  );
}
