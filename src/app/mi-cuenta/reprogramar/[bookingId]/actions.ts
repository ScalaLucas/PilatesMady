"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BookingError, rescheduleBooking } from "@/server/services/booking";

export type RescheduleState = { error?: string } | undefined;

export async function rescheduleBookingAction(
  _prevState: RescheduleState,
  formData: FormData
): Promise<RescheduleState> {
  const bookingId = String(formData.get("bookingId") ?? "");
  const newOccurrenceId = String(formData.get("newOccurrenceId") ?? "");

  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Necesitás iniciar sesión." };
  }

  try {
    await rescheduleBooking({ bookingId, userId: session.user.id, newOccurrenceId });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  redirect("/mi-cuenta");
}
