import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getValidatedSession } from "@/lib/auth-helpers";
import { Container } from "@/components/ui/Container";
import { SignOutButton } from "@/components/auth/SignOutButton";

// Panel de gestión del negocio — nunca debe indexarse.
export const metadata: Metadata = { robots: { index: false, follow: false } };

const NAV_ITEMS = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/calendario", label: "Calendario" },
  { href: "/admin/alumnas", label: "Alumnas" },
  { href: "/admin/profesoras", label: "Profesoras" },
  { href: "/admin/horarios", label: "Horarios" },
  { href: "/admin/planes", label: "Planes" },
  { href: "/admin/reservas", label: "Reservas" },
  { href: "/admin/pagos", label: "Pagos" },
  { href: "/admin/metricas", label: "Métricas" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border bg-card">
        <Container className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Panel administrador</p>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Hola, {session.user.name}
            </h1>
          </div>
          <SignOutButton />
        </Container>
        <Container className="flex flex-wrap gap-1 pb-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </Container>
      </header>
      <main className="flex-1 bg-background">
        <Container className="py-10">{children}</Container>
      </main>
    </div>
  );
}
