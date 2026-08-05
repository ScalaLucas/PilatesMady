"use client";

import { Button } from "@/components/ui/Button";
import { cancelOccurrenceAction } from "./actions";

export function CancelOccurrenceButton({ occurrenceId }: { occurrenceId: string }) {
  return (
    <form
      action={cancelOccurrenceAction}
      onSubmit={(e) => {
        if (!confirm("¿Cancelar esta clase? Se cancelan también las reservas confirmadas.")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="occurrenceId" value={occurrenceId} />
      <Button type="submit" variant="secondary" size="md">
        Cancelar clase
      </Button>
    </form>
  );
}
