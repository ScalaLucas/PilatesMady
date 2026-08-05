import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Instancia liviana, sin el provider de credenciales / Prisma: alcanza con
// leer el JWT ya firmado para decidir acceso según el callback `authorized`
// de auth.config.ts, sin abrir conexión a la base en cada request.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/admin/:path*", "/profesor/:path*", "/mi-cuenta/:path*"],
};
