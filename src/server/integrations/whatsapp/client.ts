// Cliente real de WhatsApp Cloud API (Meta Graph API) — sin librerías no
// oficiales tipo whatsapp-web.js, que dependen de una sesión de WhatsApp Web
// y pueden terminar baneando el número del estudio.
//
// Requiere que el estudio tenga una cuenta de Meta Business verificada y un
// número de WhatsApp Business conectado. Mientras esas variables no estén
// configuradas, `sendWhatsAppMessage` no intenta nada (ver
// WhatsAppNotConfiguredError) y el resto del sistema sigue funcionando con
// el link manual de wa.me como respaldo.
//
// Importante: para mensajes proactivos (fuera de la ventana de 24hs desde el
// último mensaje del usuario), Meta exige usar una plantilla aprobada, no
// texto libre. `sendWhatsAppTemplate` está pensado para eso.

const GRAPH_API_VERSION = "v21.0";

export class WhatsAppNotConfiguredError extends Error {
  constructor() {
    super("WhatsApp Cloud API no está configurado (faltan variables de entorno).");
  }
}

export class WhatsAppSendError extends Error {
  constructor(
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
  }
}

function getCredentials() {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneNumberId || !accessToken) return null;
  return { phoneNumberId, accessToken };
}

export function isWhatsAppConfigured() {
  return getCredentials() !== null;
}

async function callMessagesEndpoint(body: Record<string, unknown>) {
  const credentials = getCredentials();
  if (!credentials) throw new WhatsAppNotConfiguredError();

  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${credentials.phoneNumberId}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${credentials.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messaging_product: "whatsapp", ...body }),
  });

  if (!response.ok) {
    const details = await response.json().catch(() => null);
    throw new WhatsAppSendError(`WhatsApp respondió ${response.status}`, details);
  }

  return response.json();
}

// Texto libre — solo válido dentro de la ventana de 24hs de una conversación
// abierta por el destinatario. Útil para el aviso interno al estudio si ya
// tiene una conversación abierta con el número de la app.
export async function sendWhatsAppText(to: string, text: string) {
  return callMessagesEndpoint({
    to,
    type: "text",
    text: { body: text },
  });
}

// Mensaje de plantilla — el único tipo permitido para mensajes proactivos
// (recordatorios, confirmaciones) fuera de la ventana de 24hs. El nombre y
// los parámetros deben coincidir con una plantilla ya aprobada por Meta.
export async function sendWhatsAppTemplate(params: {
  to: string;
  templateName: string;
  languageCode?: string;
  bodyParams?: string[];
}) {
  return callMessagesEndpoint({
    to: params.to,
    type: "template",
    template: {
      name: params.templateName,
      language: { code: params.languageCode ?? "es_AR" },
      components: params.bodyParams?.length
        ? [
            {
              type: "body",
              parameters: params.bodyParams.map((text) => ({ type: "text", text })),
            },
          ]
        : undefined,
    },
  });
}
