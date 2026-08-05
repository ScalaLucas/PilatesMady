"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { OptionCard } from "@/components/booking/OptionCard";
import { Button } from "@/components/ui/Button";
import { getSlotsForDate } from "@/app/reservar/actions";
import type { WizardSelection } from "@/components/booking/types";
import { STUDIO_TIMEZONE } from "@/lib/timezone";

type Slot = Awaited<ReturnType<typeof getSlotsForDate>>[number];

export function StepTime({
  selection,
  onBack,
  onSelect,
}: {
  selection: WizardSelection;
  onBack: () => void;
  onSelect: (occurrence: { id: string; label: string; spotsLeft: number }) => void;
}) {
  const [slots, setSlots] = useState<Slot[] | null>(null);

  useEffect(() => {
    if (!selection.disciplineId || !selection.teacherId || !selection.locationId || !selection.date)
      return;
    getSlotsForDate({
      disciplineId: selection.disciplineId,
      teacherId: selection.teacherId,
      locationId: selection.locationId,
      date: selection.date,
    }).then(setSlots);
  }, [selection.disciplineId, selection.teacherId, selection.locationId, selection.date]);

  if (!slots) {
    return <p className="text-sm text-muted-foreground">Cargando horarios...</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-semibold text-foreground">¿A qué hora?</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {slots.map((slot) => {
          const startAt = toZonedTime(slot.startAt, STUDIO_TIMEZONE);
          const endAt = toZonedTime(slot.endAt, STUDIO_TIMEZONE);
          const label = `${format(startAt, "HH:mm")} a ${format(endAt, "HH:mm")}`;
          const full = slot.spotsLeft === 0;

          return (
            <OptionCard
              key={slot.id}
              title={label}
              description={full ? "Completo — anotate en lista de espera" : `${slot.spotsLeft} lugares`}
              onClick={() => onSelect({ id: slot.id, label, spotsLeft: slot.spotsLeft })}
            />
          );
        })}
      </div>
      <Button type="button" variant="ghost" onClick={onBack} className="w-fit">
        Atrás
      </Button>
    </div>
  );
}
