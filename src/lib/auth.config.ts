import type { NextAuthConfig } from "next-auth";

// Config "edge-safe": sin providers que dependan de Prisma/MariaDB (esos
// necesitan runtime Node.js, no Edge). El middleware importa este archivo
// solo, nunca ./auth.ts, para no arrastrar el driver de base de datos al
// bundle de Edge.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const { pathname } = request.nextUrl;

      if (pathname.startsWith("/admin")) return isLoggedIn && role === "ADMIN";
      if (pathname.startsWith("/profesor")) return isLoggedIn && role === "PROFESOR";
      if (pathname.startsWith("/mi-cuenta")) return isLoggedIn && role === "ALUMNO";
      return true;
    },
    jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
