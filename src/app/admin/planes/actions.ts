"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";
import { planSchema } from "@/lib/validations/admin";

export type PlanFormState = { error?: string } | undefined;

async function requireAdmin() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }
  return session;
}

export async function createPlanAction(
  _prevState: PlanFormState,
  formData: FormData
): Promise<PlanFormState> {
  await requireAdmin();

  const parsed = planSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  const studio = await getDefaultStudio();
  const plan = await db.plan.create({
    data: {
      studioId: studio.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      classesIncluded: parsed.data.classesIncluded,
      durationDays: parsed.data.durationDays,
      price: parsed.data.price,
      featured: parsed.data.featured ?? false,
    },
  });

  revalidatePath("/admin/planes");
  revalidatePath("/");
  redirect(`/admin/planes/${plan.id}`);
}

export async function updatePlanAction(
  _prevState: PlanFormState,
  formData: FormData
): Promise<PlanFormState> {
  await requireAdmin();

  const planId = String(formData.get("planId") ?? "");
  const parsed = planSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  await db.plan.update({
    where: { id: planId },
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      classesIncluded: parsed.data.classesIncluded,
      durationDays: parsed.data.durationDays,
      price: parsed.data.price,
      featured: parsed.data.featured ?? false,
    },
  });

  revalidatePath("/admin/planes");
  revalidatePath(`/admin/planes/${planId}`);
  revalidatePath("/");
  return { error: undefined };
}

export async function togglePlanActiveAction(formData: FormData) {
  await requireAdmin();

  const planId = String(formData.get("planId") ?? "");
  const nextActive = formData.get("nextActive") === "true";

  await db.plan.update({ where: { id: planId }, data: { active: nextActive } });

  revalidatePath("/admin/planes");
  revalidatePath(`/admin/planes/${planId}`);
  revalidatePath("/");
}
