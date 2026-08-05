import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";
import { PlanForm } from "../PlanForm";
import { togglePlanActiveAction, updatePlanAction } from "../actions";

export const metadata: Metadata = { title: "Editar plan" };

export default async function EditarPlanPage({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  const { planId } = await params;
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const plan = await db.plan.findUnique({ where: { id: planId } });
  if (!plan) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/planes" className="text-sm text-muted-foreground hover:text-foreground">
            ← Volver a planes
          </Link>
          <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">{plan.name}</h2>
        </div>
        <form action={togglePlanActiveAction}>
          <input type="hidden" name="planId" value={plan.id} />
          <input type="hidden" name="nextActive" value={String(!plan.active)} />
          <Button type="submit" variant={plan.active ? "secondary" : "primary"} size="md">
            {plan.active ? "Desactivar" : "Reactivar"}
          </Button>
        </form>
      </div>

      <PlanForm
        action={updatePlanAction}
        planId={plan.id}
        isEdit
        defaultValues={{
          name: plan.name,
          description: plan.description ?? "",
          classesIncluded: plan.classesIncluded,
          durationDays: plan.durationDays,
          price: Number(plan.price),
          featured: plan.featured,
        }}
      />
    </div>
  );
}
