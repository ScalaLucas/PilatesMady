import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Pago aprobado" };

export default function PagoExitosoPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <h2 className="font-display text-2xl font-semibold text-foreground">¡Pago aprobado!</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Ya estamos activando tu plan — puede demorar unos segundos en reflejarse.
      </p>
      <LinkButton href="/mi-cuenta/plan">Ver mi plan</LinkButton>
    </div>
  );
}
