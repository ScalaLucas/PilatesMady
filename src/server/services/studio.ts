import { db } from "@/lib/db";

const STUDIO_SLUG = "mady-pilates";

// Proyecto de un solo centro: siempre hay exactamente una fila de Studio,
// sembrada en prisma/seed.ts. Centralizar el lookup acá es lo único que
// hay que tocar el día que esto pase a ser multi-tenant.
export function getDefaultStudio() {
  return db.studio.findUniqueOrThrow({ where: { slug: STUDIO_SLUG } });
}
