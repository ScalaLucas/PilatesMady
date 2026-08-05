import { addDays, format, startOfMonth, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { db } from "@/lib/db";
import { getDefaultStudio } from "@/server/services/studio";

const MONTHS_BACK = 6;
const OCCUPANCY_WINDOW_DAYS = 30;

function monthLabel(date: Date) {
  const label = format(date, "MMM", { locale: es });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export async function getMonthlyRevenue(monthsBack = MONTHS_BACK) {
  const studio = await getDefaultStudio();
  const from = startOfMonth(subMonths(new Date(), monthsBack - 1));

  const payments = await db.payment.findMany({
    where: { studioId: studio.id, status: "APPROVED", createdAt: { gte: from } },
    select: { amount: true, createdAt: true },
  });

  const buckets = new Map<string, { label: string; total: number }>();
  for (let i = 0; i < monthsBack; i++) {
    const monthDate = subMonths(new Date(), monthsBack - 1 - i);
    const key = format(monthDate, "yyyy-MM");
    buckets.set(key, { label: monthLabel(monthDate), total: 0 });
  }

  for (const payment of payments) {
    const key = format(payment.createdAt, "yyyy-MM");
    const bucket = buckets.get(key);
    if (bucket) bucket.total += Number(payment.amount);
  }

  return Array.from(buckets.values());
}

export async function getRevenueByPlan() {
  const studio = await getDefaultStudio();
  const payments = await db.payment.findMany({
    where: { studioId: studio.id, status: "APPROVED" },
    include: { plan: true },
  });

  const byPlan = new Map<string, number>();
  for (const payment of payments) {
    const name = payment.plan?.name ?? "Sin plan";
    byPlan.set(name, (byPlan.get(name) ?? 0) + Number(payment.amount));
  }

  return Array.from(byPlan.entries()).map(([name, total]) => ({ name, total }));
}

export async function getNewStudentsByMonth(monthsBack = MONTHS_BACK) {
  const studio = await getDefaultStudio();
  const from = startOfMonth(subMonths(new Date(), monthsBack - 1));

  const students = await db.user.findMany({
    where: { studioId: studio.id, role: "ALUMNO", createdAt: { gte: from } },
    select: { createdAt: true },
  });

  const buckets = new Map<string, { label: string; total: number }>();
  for (let i = 0; i < monthsBack; i++) {
    const monthDate = subMonths(new Date(), monthsBack - 1 - i);
    const key = format(monthDate, "yyyy-MM");
    buckets.set(key, { label: monthLabel(monthDate), total: 0 });
  }

  for (const student of students) {
    const key = format(student.createdAt, "yyyy-MM");
    const bucket = buckets.get(key);
    if (bucket) bucket.total += 1;
  }

  return Array.from(buckets.values());
}

export async function getTeacherDemand() {
  const studio = await getDefaultStudio();
  const teachers = await db.user.findMany({
    where: { studioId: studio.id, role: "PROFESOR" },
    select: { id: true, firstName: true, lastName: true },
  });

  const bookingsByTeacher = await Promise.all(
    teachers.map(async (teacher) => {
      const total = await db.booking.count({
        where: { status: "CONFIRMED", classOccurrence: { teacherId: teacher.id } },
      });
      return { name: `${teacher.firstName} ${teacher.lastName}`, total };
    })
  );

  return bookingsByTeacher.sort((a, b) => b.total - a.total).slice(0, 4);
}

export async function getOccupancyRate() {
  const studio = await getDefaultStudio();
  const from = new Date();
  const to = addDays(from, OCCUPANCY_WINDOW_DAYS);

  const occurrences = await db.classOccurrence.findMany({
    where: { studioId: studio.id, status: "SCHEDULED", startAt: { gte: from, lte: to } },
    include: { _count: { select: { bookings: { where: { status: "CONFIRMED" } } } } },
  });

  if (occurrences.length === 0) return 0;

  const totalCapacity = occurrences.reduce((sum, o) => sum + o.capacity, 0);
  const totalBooked = occurrences.reduce((sum, o) => sum + o._count.bookings, 0);

  return totalCapacity === 0 ? 0 : Math.round((totalBooked / totalCapacity) * 100);
}

export async function getCancellationRate() {
  const studio = await getDefaultStudio();
  const [total, cancelled] = await Promise.all([
    db.booking.count({ where: { studioId: studio.id } }),
    db.booking.count({ where: { studioId: studio.id, status: "CANCELLED" } }),
  ]);

  return total === 0 ? 0 : Math.round((cancelled / total) * 100);
}

export async function getAverageAttendanceRate() {
  const studio = await getDefaultStudio();
  const [total, present] = await Promise.all([
    db.attendance.count({ where: { booking: { studioId: studio.id } } }),
    db.attendance.count({ where: { booking: { studioId: studio.id }, status: "PRESENTE" } }),
  ]);

  return total === 0 ? null : Math.round((present / total) * 100);
}
