"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { PaymentError, startPlanCheckout } from "@/server/services/payments";

export type CheckoutState = { error?: string } | undefined;

async function getAppUrl() {
  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = host?.startsWith("localhost") ? "http" : "https";
  return process.env.AUTH_URL ?? `${protocol}://${host}`;
}

export async function startCheckoutAction(
  _prevState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ALUMNO") {
    return { error: "Necesitás iniciar sesión." };
  }

  const planId = String(formData.get("planId") ?? "");
  let checkoutUrl: string;

  try {
    const appUrl = await getAppUrl();
    const result = await startPlanCheckout({ userId: session.user.id, planId, appUrl });
    checkoutUrl = result.checkoutUrl;
  } catch (error) {
    if (error instanceof PaymentError) return { error: error.message };
    throw error;
  }

  redirect(checkoutUrl);
}
