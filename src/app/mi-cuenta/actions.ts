"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  BookingError,
  cancelBooking,
  confirmWaitlistOffer,
  leaveWaitlist,
} from "@/server/services/booking";

export type ActionState = { error?: string } | undefined;

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new BookingError("Necesitás iniciar sesión.");
  }
  return session.user.id;
}

export async function cancelBookingAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const bookingId = String(formData.get("bookingId") ?? "");
  try {
    const userId = await requireUserId();
    await cancelBooking({ bookingId, userId });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }
  revalidatePath("/mi-cuenta");
}

export async function confirmWaitlistOfferAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const waitlistEntryId = String(formData.get("waitlistEntryId") ?? "");
  try {
    const userId = await requireUserId();
    await confirmWaitlistOffer({ waitlistEntryId, userId });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }
  revalidatePath("/mi-cuenta");
}

export async function leaveWaitlistAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const waitlistEntryId = String(formData.get("waitlistEntryId") ?? "");
  try {
    const userId = await requireUserId();
    await leaveWaitlist({ waitlistEntryId, userId });
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }
  revalidatePath("/mi-cuenta");
}
