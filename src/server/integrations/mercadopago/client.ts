import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import {
  WebhookSignatureValidator,
  InvalidWebhookSignatureError,
  type SignatureFailureReason,
} from "mercadopago";

export class MercadoPagoNotConfiguredError extends Error {
  constructor() {
    super("Mercado Pago no está configurado (falta MERCADOPAGO_ACCESS_TOKEN).");
  }
}

export { InvalidWebhookSignatureError };
export type { SignatureFailureReason };

let cachedClient: MercadoPagoConfig | null = null;

function getClient(): MercadoPagoConfig | null {
  if (cachedClient) return cachedClient;
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) return null;
  cachedClient = new MercadoPagoConfig({ accessToken, options: { timeout: 8000 } });
  return cachedClient;
}

export function isMercadoPagoConfigured() {
  return getClient() !== null;
}

// Checkout Pro: el comprador paga en una página hospedada por Mercado Pago
// (nunca vemos ni tocamos datos de tarjeta acá). `init_point` es la URL a la
// que hay que redirigirlo.
export async function createCheckoutPreference(params: {
  paymentId: string;
  title: string;
  price: number;
  payerEmail: string;
  successUrl: string;
  pendingUrl: string;
  failureUrl: string;
  notificationUrl: string;
}) {
  const client = getClient();
  if (!client) throw new MercadoPagoNotConfiguredError();

  const preference = new Preference(client);
  return preference.create({
    body: {
      items: [
        {
          id: params.paymentId,
          title: params.title,
          quantity: 1,
          unit_price: params.price,
          currency_id: "ARS",
        },
      ],
      payer: { email: params.payerEmail },
      external_reference: params.paymentId,
      notification_url: params.notificationUrl,
      back_urls: {
        success: params.successUrl,
        pending: params.pendingUrl,
        failure: params.failureUrl,
      },
      auto_return: "approved",
    },
  });
}

export async function getPaymentStatus(mercadoPagoPaymentId: string) {
  const client = getClient();
  if (!client) throw new MercadoPagoNotConfiguredError();

  const payment = new Payment(client);
  return payment.get({ id: mercadoPagoPaymentId });
}

// Valida que una notificación de webhook realmente venga de Mercado Pago
// (HMAC-SHA256 contra el secreto de la app) — sin esto, cualquiera podría
// POSTear "pago aprobado" y activar membresías gratis.
export function validateWebhookSignature(params: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) throw new MercadoPagoNotConfiguredError();

  WebhookSignatureValidator.validate({
    xSignature: params.xSignature,
    xRequestId: params.xRequestId,
    dataId: params.dataId,
    secret,
    toleranceSeconds: 300,
  });
}
