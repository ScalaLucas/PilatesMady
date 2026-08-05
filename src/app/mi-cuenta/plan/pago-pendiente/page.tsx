import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Pago pendiente" };

export default function PagoPendientePage() {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <h2 className="font-display text-2xl font-semibold text-foreground">Pago en proceso</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Tu pago está pendiente de confirmación (por ejemplo, pago en efectivo o transferencia).
        Te avisamos apenas se acredite.
      </p>
      <LinkButton href="/mi-cuenta/plan">Ver mi plan</LinkButton>
    </div>
  );
}
