import { addDays } from "date-fns";
import { db } from "@/lib/db";
import {
  createCheckoutPreference,
  getPaymentStatus,
  isMercadoPagoConfigured,
} from "@/server/integrations/mercadopago/client";

export class PaymentError extends Error {}

// Arma el pago pendiente en nuestra base y la preferencia de Checkout Pro en
// Mercado Pago. La membresía recién se crea/renueva cuando llega el webhook
// confirmando el pago aprobado (nunca confiamos en el redirect del navegador
// como fuente de verdad: un usuario podría cerrar la pestaña o el redirect
// podría no llegar).
export async function startPlanCheckout(params: {
  userId: string;
  planId: string;
  appUrl: string;
}) {
  if (!isMercadoPagoConfigured()) {
    throw new PaymentError("Mercado Pago no está configurado todavía.");
  }

  const [user, plan] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: params.userId } }),
    db.plan.findUniqueOrThrow({ where: { id: params.planId } }),
  ]);

  if (!plan.active) {
    throw new PaymentError("Este plan ya no está disponible.");
  }

  const payment = await db.payment.create({
    data: {
      studioId: plan.studioId,
      userId: user.id,
      planId: plan.id,
      amount: plan.price,
      status: "PENDING",
    },
  });

  const preference = await createCheckoutPreference({
    paymentId: payment.id,
    title: `Plan ${plan.name} — Mady Pilates`,
    price: Number(plan.price),
    payerEmail: user.email,
    successUrl: `${params.appUrl}/mi-cuenta/plan/pago-exitoso`,
    pendingUrl: `${params.appUrl}/mi-cuenta/plan/pago-pendiente`,
    failureUrl: `${params.appUrl}/mi-cuenta/plan/pago-fallido`,
    notificationUrl: `${params.appUrl}/api/webhooks/mercadopago`,
  });

  if (!preference.init_point) {
    throw new PaymentError("Mercado Pago no devolvió un link de pago.");
  }

  return { checkoutUrl: preference.init_point };
}

// Activa o renueva la membresía correspondiente a un pago ya confirmado
// como aprobado por Mercado Pago. Idempotente: si este Payment ya estaba
// aprobado (un webhook puede llegar duplicado), no hace nada de nuevo.
export async function applyApprovedPayment(params: {
  paymentId: string;
  mercadoPagoPaymentId: string;
}) {
  return db.$transaction(async (tx) => {
    const payment = await tx.payment.findUniqueOrThrow({
      where: { id: params.paymentId },
      include: { plan: true },
    });

    if (payment.status === "APPROVED") {
      return payment; // ya procesado, nada para hacer.
    }
    if (!payment.plan) {
      throw new PaymentError("Este pago no tiene un plan asociado.");
    }

    // Si ya tiene una membresía vigente de este plan, la extiende; si no,
    // crea una nueva. Simplifica "renovar" vs "comprar por primera vez" al
    // mismo camino.
    const existingMembership = await tx.membership.findFirst({
      where: {
        userId: payment.userId,
        planId: payment.plan.id,
        status: { in: ["ACTIVE", "PAUSED"] },
      },
      orderBy: { endDate: "desc" },
    });

    const today = new Date();
    const membership = existingMembership
      ? await tx.membership.update({
          where: { id: existingMembership.id },
          data: {
            endDate: addDays(
              existingMembership.endDate > today ? existingMembership.endDate : today,
              payment.plan.durationDays
            ),
            status: "ACTIVE",
          },
        })
      : await tx.membership.create({
          data: {
            studioId: payment.studioId,
            userId: payment.userId,
            planId: payment.plan.id,
            startDate: today,
            endDate: addDays(today, payment.plan.durationDays),
            status: "ACTIVE",
          },
        });

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "APPROVED",
        providerPaymentId: params.mercadoPagoPaymentId,
        membershipId: membership.id,
      },
    });

    return payment;
  });
}

export async function markPaymentStatus(paymentId: string, status: "REJECTED" | "PENDING") {
  await db.payment.update({ where: { id: paymentId }, data: { status } });
}

// Punto de entrada del webhook: dado el ID de pago que informó Mercado
// Pago, consulta el estado real (nunca confiamos en el "status" que venga
// en el cuerpo de la notificación, solo en el ID) y aplica el resultado.
export async function handleMercadoPagoPaymentNotification(mercadoPagoPaymentId: string) {
  const mpPayment = await getPaymentStatus(mercadoPagoPaymentId);
  const paymentId = mpPayment.external_reference;
  if (!paymentId) {
    throw new PaymentError("El pago de Mercado Pago no trae external_reference.");
  }

  if (mpPayment.status === "approved") {
    await applyApprovedPayment({ paymentId, mercadoPagoPaymentId: String(mpPayment.id) });
  } else if (mpPayment.status === "rejected" || mpPayment.status === "cancelled") {
    await markPaymentStatus(paymentId, "REJECTED");
  } else {
    await markPaymentStatus(paymentId, "PENDING");
  }
}
