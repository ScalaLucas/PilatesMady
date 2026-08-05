import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { getValidatedSession } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { getActivePlans, getCurrentMembership } from "@/server/services/membership";
import { isMercadoPagoConfigured } from "@/server/integrations/mercadopago/client";
import { LinkButton } from "@/components/ui/Button";
import { buildWhatsAppLink } from "@/lib/content/site";
import { cn } from "@/lib/utils";
import { PayOnlineButton } from "./PayOnlineButton";

export const metadata: Metadata = { title: "Mi plan" };

const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const MEMBERSHIP_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Activo",
  PAUSED: "Pausado",
  EXPIRED: "Vencido",
  CANCELLED: "Cancelado",
};

export default async function PlanPage() {
  const session = await getValidatedSession();
  if (session?.user?.role !== "ALUMNO") {
    redirect("/login");
  }

  const [membership, plans, payments] = await Promise.all([
    getCurrentMembership(session.user.id),
    getActivePlans(),
    db.payment.findMany({
      where: { userId: session.user.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const canPayOnline = isMercadoPagoConfigured();

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Tu membresía</h2>

        {membership ? (
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card px-6 py-5">
            <div className="flex items-center justify-between">
              <p className="font-medium text-foreground">{membership.plan.name}</p>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  membership.status === "ACTIVE"
                    ? "bg-primary/10 text-primary"
                    : "bg-accent/15 text-accent-foreground"
                )}
              >
                {MEMBERSHIP_STATUS_LABEL[membership.status]}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Vence el {format(membership.endDate, "d 'de' MMMM 'de' yyyy", { locale: es })}
            </p>
            {membership.plan.classesIncluded ? (
              <p className="text-sm text-muted-foreground">
                {membership.classesUsed} de {membership.plan.classesIncluded} clases usadas
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Clases ilimitadas</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Todavía no tenés un plan activo. Elegí uno abajo{" "}
            {canPayOnline ? "y pagalo online" : "y coordinamos el pago por WhatsApp"}.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">
          {membership ? "Cambiar o renovar plan" : "Planes disponibles"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col gap-3 rounded-xl border p-5",
                plan.featured ? "border-primary bg-primary/5" : "border-border bg-card"
              )}
            >
              <div>
                <p className="font-medium text-foreground">{plan.name}</p>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </div>
              <p className="font-display text-2xl font-semibold text-foreground">
                {priceFormatter.format(Number(plan.price))}
                <span className="text-sm font-normal text-muted-foreground"> / mes</span>
              </p>

              {canPayOnline ? (
                <PayOnlineButton
                  planId={plan.id}
                  variant={plan.featured ? "primary" : "secondary"}
                  label={membership ? "Renovar online" : "Pagar online"}
                />
              ) : (
                <LinkButton
                  href={buildWhatsAppLink(
                    `Hola! Quiero ${membership ? "renovar" : "sumarme"} al plan "${plan.name}" de Mady Pilates.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant={plan.featured ? "primary" : "secondary"}
                  className="justify-center"
                >
                  {membership ? "Renovar por WhatsApp" : "Sumarme por WhatsApp"}
                </LinkButton>
              )}
            </div>
          ))}
        </div>
      </section>

      {payments.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">Historial de pagos</h2>
          <ul className="flex flex-col gap-2">
            {payments.map((payment) => (
              <li
                key={payment.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-3"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {payment.plan?.name ?? "Pago"} ·{" "}
                    {priceFormatter.format(Number(payment.amount))}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(payment.createdAt, "d 'de' MMMM 'de' yyyy", { locale: es })} ·{" "}
                    {payment.status}
                  </p>
                </div>
                {payment.status === "APPROVED" ? (
                  <Link
                    href={`/mi-cuenta/plan/comprobante/${payment.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Ver comprobante
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!canPayOnline ? (
        <p className="text-sm text-muted-foreground">
          El pago online (Mercado Pago) todavía no está activado para este estudio.
        </p>
      ) : null}
    </div>
  );
}
