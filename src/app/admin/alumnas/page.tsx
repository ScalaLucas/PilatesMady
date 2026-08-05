import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Alumnas" };

export default async function AlumnasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  const students = await db.user.findMany({
    where: {
      role: "ALUMNO",
      ...(query
        ? {
            OR: [
              { firstName: { contains: query } },
              { lastName: { contains: query } },
              { email: { contains: query } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-foreground">Alumnas</h2>
        <form className="w-64">
          <Input type="search" name="q" placeholder="Buscar por nombre o email..." defaultValue={query} />
        </form>
      </div>

      {students.length === 0 ? (
        <p className="text-sm text-muted-foreground">No se encontraron alumnas.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {students.map((student) => (
            <li key={student.id}>
              <Link
                href={`/admin/alumnas/${student.id}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 hover:bg-muted"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {student.firstName} {student.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">{student.email}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    student.active ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                  )}
                >
                  {student.active ? "Activa" : "Desactivada"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
