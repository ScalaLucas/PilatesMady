import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";
import { buildWhatsAppLink } from "@/lib/content/site";

export const metadata: Metadata = { title: "Pago rechazado" };

export default function PagoFallidoPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <h2 className="font-display text-2xl font-semibold text-foreground">
        El pago no se pudo procesar
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Podés intentar de nuevo con otro medio de pago, o coordinarlo por WhatsApp.
      </p>
      <div className="flex gap-3">
        <LinkButton href="/mi-cuenta/plan">Intentar de nuevo</LinkButton>
        <LinkButton
          href={buildWhatsAppLink("Hola! Tuve un problema pagando mi plan de Mady Pilates.")}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
        >
          Escribir por WhatsApp
        </LinkButton>
      </div>
    </div>
  );
}
