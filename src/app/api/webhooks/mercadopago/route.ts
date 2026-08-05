import { NextResponse } from "next/server";
import {
  InvalidWebhookSignatureError,
  validateWebhookSignature,
} from "@/server/integrations/mercadopago/client";
import { handleMercadoPagoPaymentNotification } from "@/server/services/payments";

// Mercado Pago manda la notificación por POST, pero el `data.id` usado para
// la firma viaja en el query string (`?data.id=...`), no en el body — así
// documenta Mercado Pago el esquema de firma. Se leen ambos por robustez.
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const body = await request.json().catch(() => null);

  const topic = searchParams.get("type") ?? body?.type;
  const dataId = searchParams.get("data.id") ?? body?.data?.id ?? null;

  try {
    validateWebhookSignature({
      xSignature: request.headers.get("x-signature"),
      xRequestId: request.headers.get("x-request-id"),
      dataId,
    });
  } catch (error) {
    if (error instanceof InvalidWebhookSignatureError) {
      console.error("[mercadopago webhook] firma inválida:", error.reason);
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
    throw error;
  }

  if (topic === "payment" && dataId) {
    try {
      await handleMercadoPagoPaymentNotification(String(dataId));
    } catch (error) {
      console.error("[mercadopago webhook] error procesando pago:", error);
      // 200 igual: si devolvemos error, Mercado Pago reintenta indefinidamente
      // notificaciones que en realidad no vamos a poder procesar nunca
      // (ej. external_reference inválido). El error ya quedó logueado.
    }
  }

  return NextResponse.json({ received: true });
}
