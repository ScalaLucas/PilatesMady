import { NextResponse } from "next/server";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import type { BookingStatus } from "@/generated/prisma/client";

function csvEscape(value: string) {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET(request: Request) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as BookingStatus | null;

  const bookings = await db.booking.findMany({
    where: status ? { status } : {},
    include: {
      user: { select: { firstName: true, lastName: true, email: true, phone: true } },
      classOccurrence: { include: { discipline: true, teacher: true } },
    },
    orderBy: { classOccurrence: { startAt: "desc" } },
  });

  const header = ["Alumna", "Email", "Teléfono", "Disciplina", "Profesora", "Fecha", "Estado"];
  const rows = bookings.map((b) => {
    const start = toZonedTime(b.classOccurrence.startAt, STUDIO_TIMEZONE);
    return [
      `${b.user.firstName} ${b.user.lastName}`,
      b.user.email,
      b.user.phone ?? "",
      b.classOccurrence.discipline.name,
      `${b.classOccurrence.teacher.firstName} ${b.classOccurrence.teacher.lastName}`,
      format(start, "yyyy-MM-dd HH:mm"),
      b.status,
    ];
  });

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reservas.csv"`,
    },
  });
}
