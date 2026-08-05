"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";

export async function toggleStudentActiveAction(formData: FormData) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const studentId = String(formData.get("studentId") ?? "");
  const nextActive = formData.get("nextActive") === "true";

  await db.user.update({
    where: { id: studentId },
    data: { active: nextActive },
  });

  revalidatePath(`/admin/alumnas/${studentId}`);
  revalidatePath("/admin/alumnas");
}
