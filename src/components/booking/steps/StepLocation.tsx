"use client";

import { useEffect, useState } from "react";
import { OptionCard } from "@/components/booking/OptionCard";
import { Button } from "@/components/ui/Button";
import { getLocationsForSelection } from "@/app/reservar/actions";
import type { WizardSelection } from "@/components/booking/types";

type Location = Awaited<ReturnType<typeof getLocationsForSelection>>[number];

export function StepLocation({
  selection,
  onBack,
  onSelect,
}: {
  selection: WizardSelection;
  onBack: () => void;
  onSelect: (location: { id: string; name: string }) => void;
}) {
  const [locations, setLocations] = useState<Location[] | null>(null);

  useEffect(() => {
    if (!selection.disciplineId || !selection.teacherId) return;
    getLocationsForSelection(selection.disciplineId, selection.teacherId).then(setLocations);
  }, [selection.disciplineId, selection.teacherId]);

  if (!locations) {
    return <p className="text-sm text-muted-foreground">Cargando sedes...</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-semibold text-foreground">¿En qué sede?</h2>
      <div className="flex flex-col gap-3">
        {locations.map((location) => (
          <OptionCard
            key={location.id}
            title={location.name}
            description={location.address ?? undefined}
            onClick={() => onSelect({ id: location.id, name: location.name })}
          />
        ))}
      </div>
      <Button type="button" variant="ghost" onClick={onBack} className="w-fit">
        Atrás
      </Button>
    </div>
  );
}
