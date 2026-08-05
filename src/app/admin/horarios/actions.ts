"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addDays } from "date-fns";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";
import { generateOccurrences } from "@/server/services/occurrences";
import { classTemplateSchema } from "@/lib/validations/admin";

const GENERATION_HORIZON_DAYS = 21;

export type TemplateFormState = { error?: string } | undefined;

async function requireAdmin() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }
  return session;
}

export async function createTemplateAction(
  _prevState: TemplateFormState,
  formData: FormData
): Promise<TemplateFormState> {
  await requireAdmin();

  const parsed = classTemplateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  const studio = await getDefaultStudio();
  const template = await db.classTemplate.create({
    data: { studioId: studio.id, ...parsed.data },
  });

  await generateOccurrences(new Date(), addDays(new Date(), GENERATION_HORIZON_DAYS));

  revalidatePath("/admin/horarios");
  redirect(`/admin/horarios/${template.id}`);
}

export async function updateTemplateAction(
  _prevState: TemplateFormState,
  formData: FormData
): Promise<TemplateFormState> {
  await requireAdmin();

  const templateId = String(formData.get("templateId") ?? "");
  const parsed = classTemplateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  await db.classTemplate.update({ where: { id: templateId }, data: parsed.data });
  await generateOccurrences(new Date(), addDays(new Date(), GENERATION_HORIZON_DAYS));

  revalidatePath("/admin/horarios");
  revalidatePath(`/admin/horarios/${templateId}`);
  return { error: undefined };
}

export async function toggleTemplateActiveAction(formData: FormData) {
  await requireAdmin();

  const templateId = String(formData.get("templateId") ?? "");
  const nextActive = formData.get("nextActive") === "true";

  await db.classTemplate.update({ where: { id: templateId }, data: { active: nextActive } });

  revalidatePath("/admin/horarios");
  revalidatePath(`/admin/horarios/${templateId}`);
}
