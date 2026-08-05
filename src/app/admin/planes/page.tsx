import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Planes" };

const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export default async function PlanesPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const studio = await getDefaultStudio();
  const plans = await db.plan.findMany({
    where: { studioId: studio.id },
    orderBy: { price: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Planes</h2>
        <LinkButton href="/admin/planes/nuevo" size="md">
          Nuevo plan
        </LinkButton>
      </div>

      <ul className="flex flex-col gap-2">
        {plans.map((plan) => (
          <li key={plan.id}>
            <Link
              href={`/admin/planes/${plan.id}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 hover:bg-muted"
            >
              <div>
                <p className="font-medium text-foreground">
                  {plan.name} {plan.featured ? "· Destacado" : ""}
                </p>
                <p className="text-sm text-muted-foreground">
                  {priceFormatter.format(Number(plan.price))} / mes ·{" "}
                  {plan.classesIncluded ? `${plan.classesIncluded} clases` : "Ilimitado"}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  plan.active ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                )}
              >
                {plan.active ? "Activo" : "Inactivo"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
