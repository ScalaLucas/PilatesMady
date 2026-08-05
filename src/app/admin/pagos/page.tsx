import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pagos" };

const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export default async function PagosPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const payments = await db.payment.findMany({
    include: { user: true, plan: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totalApproved = payments
    .filter((p) => p.status === "APPROVED")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Pagos</h2>
        <p className="text-sm text-muted-foreground">
          Total aprobado: <span className="font-semibold text-foreground">{priceFormatter.format(totalApproved)}</span>
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Alumna</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Monto</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {payments.map((payment) => (
              <tr key={payment.id} className="bg-card">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">
                    {payment.user.firstName} {payment.user.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">{payment.user.email}</p>
                </td>
                <td className="px-4 py-3 text-foreground">{payment.plan?.name ?? "-"}</td>
                <td className="px-4 py-3 text-foreground">
                  {priceFormatter.format(Number(payment.amount))}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {format(payment.createdAt, "d MMM yyyy, HH:mm", { locale: es })}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      payment.status === "APPROVED"
                        ? "bg-primary/10 text-primary"
                        : payment.status === "REJECTED"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-muted-foreground/10 text-muted-foreground"
                    )}
                  >
                    {payment.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">Todavía no hay pagos.</p>
        ) : null}
      </div>
    </div>
  );
}
