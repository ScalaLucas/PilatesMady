import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { studio } from "@/lib/content/site";

export const metadata: Metadata = { title: "Comprobante de pago" };

const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export default async function ComprobantePage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const { paymentId } = await params;
  const session = await getValidatedSession();
  if (session?.user?.role !== "ALUMNO") {
    redirect("/login");
  }

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { plan: true, user: true },
  });

  if (!payment || payment.userId !== session.user.id) {
    notFound();
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 rounded-2xl border border-border bg-card p-8 print:border-none">
      <div className="text-center">
        <p className="font-display text-xl font-semibold text-foreground">{studio.name}</p>
        <p className="text-sm text-muted-foreground">Comprobante de pago</p>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Alumna</dt>
        <dd className="text-foreground">
          {payment.user.firstName} {payment.user.lastName}
        </dd>
        <dt className="text-muted-foreground">Plan</dt>
        <dd className="text-foreground">{payment.plan?.name ?? "-"}</dd>
        <dt className="text-muted-foreground">Monto</dt>
        <dd className="text-foreground">{priceFormatter.format(Number(payment.amount))}</dd>
        <dt className="text-muted-foreground">Estado</dt>
        <dd className="text-foreground">{payment.status}</dd>
        <dt className="text-muted-foreground">Fecha</dt>
        <dd className="text-foreground">
          {format(payment.createdAt, "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
        </dd>
        <dt className="text-muted-foreground">N° de operación</dt>
        <dd className="text-foreground">{payment.providerPaymentId ?? "-"}</dd>
      </dl>

      <p className="text-center text-xs text-muted-foreground print:hidden">
        Podés guardar este comprobante como PDF con Ctrl/Cmd + P.
      </p>
    </div>
  );
}
