"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { confirmWaitlistOfferAction, leaveWaitlistAction } from "./actions";

export function ConfirmWaitlistButton({ waitlistEntryId }: { waitlistEntryId: string }) {
  const [state, formAction, pending] = useActionState(confirmWaitlistOfferAction, undefined);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="waitlistEntryId" value={waitlistEntryId} />
      <Button type="submit" size="md" disabled={pending}>
        {pending ? "Confirmando..." : "Confirmar lugar"}
      </Button>
      {state?.error ? <p className="text-xs text-destructive">{state.error}</p> : null}
    </form>
  );
}

export function LeaveWaitlistButton({ waitlistEntryId }: { waitlistEntryId: string }) {
  const [state, formAction, pending] = useActionState(leaveWaitlistAction, undefined);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="waitlistEntryId" value={waitlistEntryId} />
      <Button type="submit" variant="ghost" size="md" disabled={pending}>
        {pending ? "Saliendo..." : "Salir de la lista"}
      </Button>
      {state?.error ? <p className="text-xs text-destructive">{state.error}</p> : null}
    </form>
  );
}
