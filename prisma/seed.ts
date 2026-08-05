import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import { generateOccurrences } from "../src/server/services/occurrences";

const SALT_ROUNDS = 10;
const DEMO_TEACHER_EMAIL = "profesora.demo@madypilates.com";
const DEMO_TEACHER_PASSWORD = "ProfesoraDemo123!";

async function main() {
  const studio = await db.studio.upsert({
    where: { slug: "mady-pilates" },
    update: {},
    create: {
      name: "Mady Pilates",
      slug: "mady-pilates",
      instagramHandle: "mady_pilates",
    },
  });

  const discipline = await db.discipline.upsert({
    where: { studioId_slug: { studioId: studio.id, slug: "reformer" } },
    update: {},
    create: {
      studioId: studio.id,
      name: "Pilates Reformer",
      slug: "reformer",
      description: "Clases de pilates con máquina reformer, en grupos reducidos.",
    },
  });

  const location = await db.location.upsert({
    where: { id: `${studio.id}-sede-principal` },
    update: {},
    create: {
      id: `${studio.id}-sede-principal`,
      studioId: studio.id,
      name: "Sede principal",
      address: "Dr. Ignacio Arieta 293, Villa Luzuriaga",
    },
  });

  // Profesora de demostración: reemplazar por profesoras reales desde el
  // panel admin.
  const teacher = await db.user.upsert({
    where: { email: DEMO_TEACHER_EMAIL },
    update: { firstName: "Profesora", lastName: "Estela" },
    create: {
      studioId: studio.id,
      role: "PROFESOR",
      email: DEMO_TEACHER_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_TEACHER_PASSWORD, SALT_ROUNDS),
      firstName: "Profesora",
      lastName: "Estela",
      specialties: "Pilates Reformer",
    },
  });

  // Plantilla de horarios de demostración: lunes/miércoles/viernes 8:00 y
  // 18:00. Reemplazar/ampliar desde el panel admin (Etapa 6).
  const templateSchedule: Array<{ dayOfWeek: number; startTime: string }> = [
    { dayOfWeek: 1, startTime: "08:00" },
    { dayOfWeek: 1, startTime: "18:00" },
    { dayOfWeek: 3, startTime: "08:00" },
    { dayOfWeek: 3, startTime: "18:00" },
    { dayOfWeek: 5, startTime: "08:00" },
    { dayOfWeek: 5, startTime: "18:00" },
  ];

  for (const slot of templateSchedule) {
    const templateId = `${studio.id}-reformer-${slot.dayOfWeek}-${slot.startTime}`;
    await db.classTemplate.upsert({
      where: { id: templateId },
      update: {},
      create: {
        id: templateId,
        studioId: studio.id,
        disciplineId: discipline.id,
        teacherId: teacher.id,
        locationId: location.id,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        durationMinutes: 50,
        capacity: 8,
      },
    });
  }

  const today = new Date();
  const threeWeeksOut = new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000);
  const { created } = await generateOccurrences(today, threeWeeksOut);
  console.log(`Generadas ${created} clases nuevas para las próximas 3 semanas.`);

  // Planes de referencia — precios a confirmar con el estudio, editables
  // más adelante desde el panel admin (Etapa 6).
  const planSeeds: Array<{
    slugSuffix: string;
    name: string;
    description: string;
    classesIncluded: number | null;
    durationDays: number;
    price: number;
    featured?: boolean;
  }> = [
    {
      slugSuffix: "4-clases",
      name: "4 clases",
      description: "Ideal para empezar con calma.",
      classesIncluded: 4,
      durationDays: 30,
      price: 28000,
    },
    {
      slugSuffix: "8-clases",
      name: "8 clases",
      description: "El plan más elegido.",
      classesIncluded: 8,
      durationDays: 30,
      price: 48000,
      featured: true,
    },
    {
      slugSuffix: "12-clases",
      name: "12 clases",
      description: "Para quienes entrenan 3 veces por semana.",
      classesIncluded: 12,
      durationDays: 30,
      price: 64000,
    },
    {
      slugSuffix: "ilimitado",
      name: "Ilimitado",
      description: "Todas las clases que quieras, cuando quieras.",
      classesIncluded: null,
      durationDays: 30,
      price: 82000,
    },
  ];

  for (const plan of planSeeds) {
    const planId = `${studio.id}-plan-${plan.slugSuffix}`;
    await db.plan.upsert({
      where: { id: planId },
      update: {},
      create: {
        id: planId,
        studioId: studio.id,
        name: plan.name,
        description: plan.description,
        classesIncluded: plan.classesIncluded,
        durationDays: plan.durationDays,
        price: plan.price,
        featured: plan.featured ?? false,
      },
    });
  }
  console.log(`${planSeeds.length} planes listos.`);

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    await db.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        studioId: studio.id,
        role: "ADMIN",
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, SALT_ROUNDS),
        firstName: "Admin",
        lastName: "Mady Pilates",
      },
    });
    console.log(`Usuario admin listo (${adminEmail}).`);
  } else {
    console.warn(
      "SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD no están definidos en .env — no se creó usuario admin."
    );
  }

  console.log(`Seed listo para el estudio "${studio.name}" (${studio.id}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
