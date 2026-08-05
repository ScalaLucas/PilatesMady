"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getValidatedSession } from "@/lib/auth-helpers";
import { cancelOccurrence } from "@/server/services/occurrences";

export async function cancelOccurrenceAction(formData: FormData) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const occurrenceId = String(formData.get("occurrenceId") ?? "");
  await cancelOccurrence(occurrenceId);

  revalidatePath("/admin/calendario");
  revalidatePath("/admin");
}
