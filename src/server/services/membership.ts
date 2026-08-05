import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";

export async function getActivePlans() {
  const studio = await getDefaultStudio();
  return db.plan.findMany({
    where: { studioId: studio.id, active: true },
    orderBy: { price: "asc" },
  });
}

// La membresía "vigente" del alumno: la última que no esté cancelada,
// independientemente de si ya venció (para poder ofrecer "renovar").
export async function getCurrentMembership(userId: string) {
  return db.membership.findFirst({
    where: { userId, status: { in: ["ACTIVE", "PAUSED", "EXPIRED"] } },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });
}
