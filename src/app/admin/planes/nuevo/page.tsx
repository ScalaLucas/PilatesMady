import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { PlanForm } from "../PlanForm";
import { createPlanAction } from "../actions";

export const metadata: Metadata = { title: "Nuevo plan" };

export default async function NuevoPlanPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/planes" className="text-sm text-muted-foreground hover:text-foreground">
          ← Volver a planes
        </Link>
        <h2 className="font-display mt-2 text-2xl font-semibold text-foreground">Nuevo plan</h2>
      </div>
      <PlanForm action={createPlanAction} />
    </div>
  );
}
