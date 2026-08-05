"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { db } from "@/lib/db";
import { getRoleHomePath } from "@/lib/auth-helpers";
import { loginSchema } from "@/lib/validations/auth";
import { enforceRateLimit, getClientIp, RateLimitError } from "@/lib/rate-limit";

export type LoginState = { error?: string } | undefined;

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Revisá el email y la contraseña." };
  }

  try {
    const ip = await getClientIp();
    // Frena fuerza bruta: por IP y también por la cuenta apuntada, para que
    // no alcance con rotar de cuenta objetivo desde la misma conexión.
    await enforceRateLimit("login-ip", ip, 15, 5 * 60);
    await enforceRateLimit("login-email", parsed.data.email, 8, 5 * 60);
  } catch (error) {
    if (error instanceof RateLimitError) return { error: error.message };
    throw error;
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email o contraseña incorrectos." };
    }
    throw error;
  }

  const user = await db.user.findUniqueOrThrow({ where: { email: parsed.data.email } });
  redirect(getRoleHomePath(user.role));
}
