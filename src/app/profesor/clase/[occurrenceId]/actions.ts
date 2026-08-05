"use server";

import { revalidatePath } from "next/cache";
import { getValidatedSession } from "@/lib/auth-helpers";
import { AttendanceError, markAttendance } from "@/server/services/attendance";
import type { AttendanceStatus } from "@/generated/prisma/client";

export type MarkAttendanceState = { error?: string } | undefined;

export async function markAttendanceAction(
  _prevState: MarkAttendanceState,
  formData: FormData
): Promise<MarkAttendanceState> {
  const session = await getValidatedSession();
  if (session?.user?.role !== "PROFESOR") {
    return { error: "Necesitás iniciar sesión como profesora." };
  }

  const bookingId = String(formData.get("bookingId") ?? "");
  const status = String(formData.get("status") ?? "") as AttendanceStatus;
  const notes = String(formData.get("notes") ?? "");
  const occurrenceId = String(formData.get("occurrenceId") ?? "");

  try {
    await markAttendance({ bookingId, teacherId: session.user.id, status, notes: notes || undefined });
  } catch (error) {
    if (error instanceof AttendanceError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/profesor/clase/${occurrenceId}`);
  revalidatePath("/profesor");
}
