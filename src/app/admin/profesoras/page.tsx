import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Profesoras" };

export default async function ProfesorasPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const teachers = await db.user.findMany({
    where: { role: "PROFESOR" },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Profesoras</h2>
        <LinkButton href="/admin/profesoras/nueva" size="md">
          Nueva profesora
        </LinkButton>
      </div>

      <ul className="flex flex-col gap-2">
        {teachers.map((teacher) => (
          <li key={teacher.id}>
            <Link
              href={`/admin/profesoras/${teacher.id}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 hover:bg-muted"
            >
              <div>
                <p className="font-medium text-foreground">
                  {teacher.firstName} {teacher.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {teacher.email} {teacher.specialties ? `· ${teacher.specialties}` : ""}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  teacher.active ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                )}
              >
                {teacher.active ? "Activa" : "Desactivada"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
