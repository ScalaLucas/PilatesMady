"use client";

import { useEffect, useState } from "react";
import { OptionCard } from "@/components/booking/OptionCard";
import { getDisciplines } from "@/app/reservar/actions";

type Discipline = Awaited<ReturnType<typeof getDisciplines>>[number];

export function StepDiscipline({ onSelect }: { onSelect: (discipline: Discipline) => void }) {
  const [disciplines, setDisciplines] = useState<Discipline[] | null>(null);

  useEffect(() => {
    getDisciplines().then(setDisciplines);
  }, []);

  if (!disciplines) {
    return <p className="text-sm text-muted-foreground">Cargando disciplinas...</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-semibold text-foreground">
        ¿Qué disciplina querés reservar?
      </h2>
      <div className="flex flex-col gap-3">
        {disciplines.map((discipline) => (
          <OptionCard
            key={discipline.id}
            title={discipline.name}
            description={discipline.description ?? undefined}
            onClick={() => onSelect(discipline)}
          />
        ))}
      </div>
    </div>
  );
}
