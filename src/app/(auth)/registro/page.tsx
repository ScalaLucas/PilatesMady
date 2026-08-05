import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function RegisterPage() {
  const session = await getValidatedSession();
  if (session?.user) {
    redirect("/mi-cuenta");
  }

  return (
    <>
      <h1 className="font-display mb-6 text-center text-2xl font-semibold text-foreground">
        Creá tu cuenta
      </h1>
      <RegisterForm />
    </>
  );
}
