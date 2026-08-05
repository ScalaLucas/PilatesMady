import { headers } from "next/headers";

// Limitador en memoria de proceso — alcanza para un solo estudio corriendo
// como proceso Node persistente (mismo patrón que node-cron in-process:
// nada de Redis/colas externas para esta escala). Se reinicia con el
// servidor, lo cual es aceptable: el objetivo es frenar ráfagas de fuerza
// bruta o spam, no ser un límite perfecto entre reinicios.
const attempts = new Map<string, { count: number; resetAt: number }>();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key);
  }
}, 60_000).unref();

export class RateLimitError extends Error {
  constructor() {
    super("Demasiados intentos. Esperá un momento y volvé a intentar.");
  }
}

export async function getClientIp() {
  const headersList = await headers();
  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return headersList.get("x-real-ip") ?? "unknown";
}

/**
 * Ventana fija simple: hasta `limit` intentos cada `windowSeconds` por clave.
 * Lanza `RateLimitError` al superarse.
 */
export async function enforceRateLimit(
  action: string,
  key: string,
  limit: number,
  windowSeconds: number
) {
  const bucketKey = `${action}:${key}`;
  const now = Date.now();
  const entry = attempts.get(bucketKey);

  if (!entry || entry.resetAt <= now) {
    attempts.set(bucketKey, { count: 1, resetAt: now + windowSeconds * 1000 });
    return;
  }

  if (entry.count >= limit) {
    throw new RateLimitError();
  }

  entry.count += 1;
}
