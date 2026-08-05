import { startOfDay } from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";

// Todos los horarios de clase se cargan como hora de pared de Buenos Aires
// y se convierten a UTC para guardar en la base — así el servidor puede
// correr en cualquier timezone (ej. UTC en Hostinger) sin desfasar horarios.
export const STUDIO_TIMEZONE = "America/Argentina/Buenos_Aires";

// Punto de partida del "día" del estudio, como instante UTC — usar esto
// (no `startOfDay(new Date())`) para cualquier filtro "desde hoy", así no
// depende del timezone del servidor.
export function studioStartOfDay(instant: Date = new Date()): Date {
  const zoned = toZonedTime(instant, STUDIO_TIMEZONE);
  return fromZonedTime(startOfDay(zoned), STUDIO_TIMEZONE);
}

// A qué día calendario (Buenos Aires) corresponde un instante UTC —
// devuelve el instante UTC de las 00:00 de ese día, para agrupar/comparar.
export function studioDayKey(instant: Date): string {
  return studioStartOfDay(instant).toISOString();
}
