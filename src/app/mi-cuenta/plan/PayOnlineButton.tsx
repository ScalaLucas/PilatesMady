"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { startCheckoutAction } from "./actions";

export function PayOnlineButton({
  planId,
  variant,
  label,
}: {
  planId: string;
  variant: "primary" | "secondary";
  label: string;
}) {
  const [state, formAction, pending] = useActionState(startCheckoutAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="planId" value={planId} />
      <Button type="submit" variant={variant} disabled={pending} className="w-full justify-center">
        {pending ? "Redirigiendo..." : label}
      </Button>
      {state?.error ? <p className="text-xs text-destructive">{state.error}</p> : null}
    </form>
  );
}
