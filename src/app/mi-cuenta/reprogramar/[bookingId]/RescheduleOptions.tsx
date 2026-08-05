"use client";

import { useActionState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";
import { Button } from "@/components/ui/Button";
import { STUDIO_TIMEZONE } from "@/lib/timezone";
import { rescheduleBookingAction } from "./actions";

type Option = {
  id: string;
  startAt: string;
  endAt: string;
  spotsLeft: number;
};

export function RescheduleOptions({ bookingId, options }: { bookingId: string; options: Option[] }) {
  const [state, formAction, pending] = useActionState(rescheduleBookingAction, undefined);

  if (options.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No hay otros horarios disponibles en las próximas semanas para esta misma clase.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {options.map((option) => {
        const startAt = toZonedTime(option.startAt, STUDIO_TIMEZONE);
        const endAt = toZonedTime(option.endAt, STUDIO_TIMEZONE);
        return (
          <form
            key={option.id}
            action={formAction}
            className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-3"
          >
            <input type="hidden" name="bookingId" value={bookingId} />
            <input type="hidden" name="newOccurrenceId" value={option.id} />
            <div>
              <p className="font-medium text-foreground">
                {format(startAt, "EEEE d 'de' MMMM", { locale: es })}
              </p>
              <p className="text-sm text-muted-foreground">
                {format(startAt, "HH:mm")} a {format(endAt, "HH:mm")} · {option.spotsLeft} lugares
              </p>
            </div>
            <Button type="submit" size="md" disabled={pending}>
              Elegir
            </Button>
          </form>
        );
      })}
    </div>
  );
}
