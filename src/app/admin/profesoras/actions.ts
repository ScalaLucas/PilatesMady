"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";
import { createTeacherSchema, updateTeacherSchema } from "@/lib/validations/admin";

const SALT_ROUNDS = 10;

export type TeacherFormState = { error?: string } | undefined;

async function requireAdmin() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }
  return session;
}

export async function createTeacherAction(
  _prevState: TeacherFormState,
  formData: FormData
): Promise<TeacherFormState> {
  await requireAdmin();

  const parsed = createTeacherSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { error: "Ya existe una cuenta con ese email." };
  }

  const studio = await getDefaultStudio();
  const passwordHash = await bcrypt.hash(parsed.data.password, SALT_ROUNDS);

  const teacher = await db.user.create({
    data: {
      studioId: studio.id,
      role: "PROFESOR",
      email: parsed.data.email,
      passwordHash,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      phone: parsed.data.phone || null,
      specialties: parsed.data.specialties || null,
      bio: parsed.data.bio || null,
    },
  });

  revalidatePath("/admin/profesoras");
  redirect(`/admin/profesoras/${teacher.id}`);
}

export async function updateTeacherAction(
  _prevState: TeacherFormState,
  formData: FormData
): Promise<TeacherFormState> {
  await requireAdmin();

  const teacherId = String(formData.get("teacherId") ?? "");
  const parsed = updateTeacherSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos." };
  }

  const existing = await db.user.findFirst({
    where: { email: parsed.data.email, NOT: { id: teacherId } },
  });
  if (existing) {
    return { error: "Ya existe otra cuenta con ese email." };
  }

  await db.user.update({
    where: { id: teacherId },
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      specialties: parsed.data.specialties || null,
      bio: parsed.data.bio || null,
      ...(parsed.data.password ? { passwordHash: await bcrypt.hash(parsed.data.password, SALT_ROUNDS) } : {}),
    },
  });

  revalidatePath("/admin/profesoras");
  revalidatePath(`/admin/profesoras/${teacherId}`);
  return { error: undefined };
}

export async function toggleTeacherActiveAction(formData: FormData) {
  await requireAdmin();

  const teacherId = String(formData.get("teacherId") ?? "");
  const nextActive = formData.get("nextActive") === "true";

  await db.user.update({ where: { id: teacherId }, data: { active: nextActive } });

  revalidatePath("/admin/profesoras");
  revalidatePath(`/admin/profesoras/${teacherId}`);
}
