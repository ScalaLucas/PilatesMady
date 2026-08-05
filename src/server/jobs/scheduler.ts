import cron from "node-cron";
import { addDays } from "date-fns";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { expireStaleWaitlistOffers } from "@/server/services/booking";
import { generateOccurrences } from "@/server/services/occurrences";
import { sendClassReminders, sendMembershipExpiryReminders } from "@/server/services/notifications";

const OCCURRENCE_GENERATION_HORIZON_DAYS = 21;

let started = false;

// Se registra una sola vez cuando arranca el proceso Node (ver
// instrumentation.ts). A esta escala (un solo centro) alcanza con cron
// dentro del mismo proceso — no hace falta una cola externa tipo Redis/BullMQ.
export function startScheduledJobs() {
  if (started) return;
  started = true;

  // Recordatorios de clase: cada 15 minutos, cubre las ventanas de 24hs y 2hs.
  cron.schedule(
    "*/15 * * * *",
    async () => {
      try {
        const { sent } = await sendClassReminders();
        if (sent > 0) console.log(`[cron] recordatorios de clase enviados: ${sent}`);
      } catch (error) {
        console.error("[cron] error en recordatorios de clase:", error);
      }
    },
    { timezone: STUDIO_TIMEZONE, noOverlap: true }
  );

  // Lista de espera: vence ofrecimientos no confirmados a tiempo y promueve
  // al siguiente en la fila.
  cron.schedule(
    "*/15 * * * *",
    async () => {
      try {
        const { expired } = await expireStaleWaitlistOffers();
        if (expired > 0) console.log(`[cron] ofrecimientos de lista de espera vencidos: ${expired}`);
      } catch (error) {
        console.error("[cron] error en lista de espera:", error);
      }
    },
    { timezone: STUDIO_TIMEZONE, noOverlap: true }
  );

  // Vencimientos de membresía: una vez por día a la mañana.
  cron.schedule(
    "0 9 * * *",
    async () => {
      try {
        const { sent } = await sendMembershipExpiryReminders();
        if (sent > 0) console.log(`[cron] avisos de vencimiento enviados: ${sent}`);
      } catch (error) {
        console.error("[cron] error en avisos de vencimiento:", error);
      }
    },
    { timezone: STUDIO_TIMEZONE, noOverlap: true }
  );

  // Mantiene la ventana de clases generadas siempre ~3 semanas hacia
  // adelante, sin depender de que un admin edite un horario para disparar
  // la generación.
  cron.schedule(
    "0 3 * * 0",
    async () => {
      try {
        const { created } = await generateOccurrences(
          new Date(),
          addDays(new Date(), OCCURRENCE_GENERATION_HORIZON_DAYS)
        );
        console.log(`[cron] clases generadas: ${created}`);
      } catch (error) {
        console.error("[cron] error generando clases:", error);
      }
    },
    { timezone: STUDIO_TIMEZONE, noOverlap: true }
  );

  console.log("[cron] jobs registrados");
}
