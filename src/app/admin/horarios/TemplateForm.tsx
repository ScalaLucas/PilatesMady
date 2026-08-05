"use client";

import { useActionState } from "react";
import { Input, Label } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { WEEKDAY_LABELS } from "@/lib/weekdays";
import type { TemplateFormState } from "./actions";

type Option = { id: string; name: string };

export function TemplateForm({
  action,
  templateId,
  disciplines,
  teachers,
  locations,
  defaultValues,
  isEdit,
}: {
  action: (state: TemplateFormState, formData: FormData) => Promise<TemplateFormState>;
  templateId?: string;
  disciplines: Option[];
  teachers: Option[];
  locations: Option[];
  defaultValues?: {
    disciplineId: string;
    teacherId: string;
    locationId: string;
    dayOfWeek: number;
    startTime: string;
    durationMinutes: number;
    capacity: number;
  };
  isEdit?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-4">
      {templateId ? <input type="hidden" name="templateId" value={templateId} /> : null}

      <div>
        <Label htmlFor="disciplineId">Disciplina</Label>
        <Select id="disciplineId" name="disciplineId" defaultValue={defaultValues?.disciplineId} required>
          {disciplines.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="teacherId">Profesora</Label>
        <Select id="teacherId" name="teacherId" defaultValue={defaultValues?.teacherId} required>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="locationId">Sede</Label>
        <Select id="locationId" name="locationId" defaultValue={defaultValues?.locationId} required>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="dayOfWeek">Día</Label>
          <Select id="dayOfWeek" name="dayOfWeek" defaultValue={defaultValues?.dayOfWeek ?? 1} required>
            {WEEKDAY_LABELS.map((label, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="startTime">Horario</Label>
          <Input
            id="startTime"
            name="startTime"
            type="time"
            defaultValue={defaultValues?.startTime ?? "08:00"}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="durationMinutes">Duración (min)</Label>
          <Input
            id="durationMinutes"
            name="durationMinutes"
            type="number"
            min={15}
            max={240}
            defaultValue={defaultValues?.durationMinutes ?? 50}
            required
          />
        </div>
        <div>
          <Label htmlFor="capacity">Cupo</Label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            max={50}
            defaultValue={defaultValues?.capacity ?? 8}
            required
          />
        </div>
      </div>

      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear horario"}
      </Button>
    </form>
  );
}
