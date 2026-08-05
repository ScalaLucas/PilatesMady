"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { OptionCard } from "@/components/booking/OptionCard";
import { Button } from "@/components/ui/Button";
import { getAvailableDates } from "@/app/reservar/actions";
import type { WizardSelection } from "@/components/booking/types";
import { STUDIO_TIMEZONE } from "@/lib/timezone";

export function StepDate({
  selection,
  onBack,
  onSelect,
}: {
  selection: WizardSelection;
  onBack: () => void;
  onSelect: (date: string) => void;
}) {
  const [dates, setDates] = useState<string[] | null>(null);

  useEffect(() => {
    if (!selection.disciplineId || !selection.teacherId || !selection.locationId) return;
    getAvailableDates({
      disciplineId: selection.disciplineId,
      teacherId: selection.teacherId,
      locationId: selection.locationId,
    }).then(setDates);
  }, [selection.disciplineId, selection.teacherId, selection.locationId]);

  if (!dates) {
    return <p className="text-sm text-muted-foreground">Cargando fechas disponibles...</p>;
  }

  if (dates.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold text-foreground">¿Qué día?</h2>
        <p className="text-sm text-muted-foreground">
          No hay clases programadas en las próximas semanas para esta combinación. Escribinos
          por WhatsApp y lo coordinamos.
        </p>
        <Button type="button" variant="ghost" onClick={onBack} className="w-fit">
          Atrás
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-semibold text-foreground">¿Qué día?</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {dates.map((iso) => {
          const date = toZonedTime(iso, STUDIO_TIMEZONE);
          return (
            <OptionCard
              key={iso}
              title={format(date, "d/MM/yyyy")}
              onClick={() => onSelect(format(date, "yyyy-MM-dd"))}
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
