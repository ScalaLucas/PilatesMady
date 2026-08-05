import type { Role } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export function getRoleHomePath(role: Role): string {
  if (role === "ADMIN") return "/admin";
  if (role === "PROFESOR") return "/profesor";
  return "/mi-cuenta";
}

// El JWT de sesión sigue siendo válido aunque el usuario haya sido borrado
// o desactivado en la base (ej. lo hizo un admin). Las páginas que
// redirigen según haya o no sesión deben usar esto en vez de `auth()` a
// secas, para no romper con un 500 por una sesión "huérfana" ni dejar
// entrar a alguien que un admin acaba de desactivar.
export async function getValidatedSession() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, active: true },
  });
  if (!user || !user.active) return null;

  return session;
}
