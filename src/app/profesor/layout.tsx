import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { Container } from "@/components/ui/Container";
import { SignOutButton } from "@/components/auth/SignOutButton";

// Panel interno — nunca debe indexarse.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ProfesorLayout({ children }: { children: React.ReactNode }) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "PROFESOR") {
    redirect("/login");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border bg-card">
        <Container className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Panel de profesora</p>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Hola, {session.user.name}
            </h1>
          </div>
          <SignOutButton />
        </Container>
      </header>
      <main className="flex-1 bg-background">
        <Container className="py-10">{children}</Container>
      </main>
    </div>
  );
}
