"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { signIn } from "@/lib/auth";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validations/auth";
import { getDefaultStudio } from "@/server/services/studio";
import { enforceRateLimit, getClientIp, RateLimitError } from "@/lib/rate-limit";

export type RegisterState = { error?: string } | undefined;

const SALT_ROUNDS = 10;

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisá los datos ingresados." };
  }

  try {
    await enforceRateLimit("registro", await getClientIp(), 5, 10 * 60);
  } catch (error) {
    if (error instanceof RateLimitError) return { error: error.message };
    throw error;
  }

  const { firstName, lastName, email, phone, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Ya existe una cuenta con ese email." };
  }

  const studio = await getDefaultStudio();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // El registro público siempre crea alumnas/os. Las cuentas de profesoras
  // y administración se crean desde el panel admin (Etapa 6), no acá.
  await db.user.create({
    data: {
      studioId: studio.id,
      role: "ALUMNO",
      email,
      passwordHash,
      firstName,
      lastName,
      phone: phone || null,
    },
  });

  await signIn("credentials", { email, password, redirect: false });

  redirect("/mi-cuenta");
}
