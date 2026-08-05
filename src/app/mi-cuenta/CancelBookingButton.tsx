"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { cancelBookingAction } from "./actions";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState(cancelBookingAction, undefined);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="bookingId" value={bookingId} />
      <Button type="submit" variant="secondary" size="md" disabled={pending}>
        {pending ? "Cancelando..." : "Cancelar"}
      </Button>
      {state?.error ? <p className="text-xs text-destructive">{state.error}</p> : null}
    </form>
  );
}
