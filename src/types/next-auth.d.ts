// `next-auth` y `next-auth/jwt` re-exportan los tipos de `@auth/core`
// (`export type { Session, User } from "@auth/core/types"`), así que la
// ampliación de módulo tiene que apuntar a `@auth/core`, no a los shims de
// `next-auth` — si no, TypeScript crea una interfaz "huérfana" que nunca se
// fusiona con la que realmente usan los callbacks.
import type { DefaultSession } from "@auth/core/types";
import type { Role } from "@/generated/prisma/client";

declare module "@auth/core/types" {
  interface User {
    role: Role;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}
