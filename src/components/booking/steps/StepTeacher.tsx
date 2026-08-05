"use client";

import { useEffect, useState } from "react";
import { OptionCard } from "@/components/booking/OptionCard";
import { Button } from "@/components/ui/Button";
import { getTeachersForDiscipline } from "@/app/reservar/actions";
import type { WizardSelection } from "@/components/booking/types";

type Teacher = Awaited<ReturnType<typeof getTeachersForDiscipline>>[number];

export function StepTeacher({
  selection,
  onBack,
  onSelect,
}: {
  selection: WizardSelection;
  onBack: () => void;
  onSelect: (teacher: { id: string; name: string }) => void;
}) {
  const [teachers, setTeachers] = useState<Teacher[] | null>(null);

  useEffect(() => {
    if (!selection.disciplineId) return;
    getTeachersForDiscipline(selection.disciplineId).then(setTeachers);
  }, [selection.disciplineId]);

  if (!teachers) {
    return <p className="text-sm text-muted-foreground">Cargando profesoras...</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-semibold text-foreground">
        ¿Con qué profesora?
      </h2>
      <div className="flex flex-col gap-3">
        {teachers.map((teacher) => (
          <OptionCard
            key={teacher.id}
            title={`${teacher.firstName} ${teacher.lastName}`}
            description={teacher.specialties ?? undefined}
            onClick={() => onSelect({ id: teacher.id, name: `${teacher.firstName} ${teacher.lastName}` })}
          />
        ))}
      </div>
      <Button type="button" variant="ghost" onClick={onBack} className="w-fit">
        Atrás
      </Button>
    </div>
  );
}
