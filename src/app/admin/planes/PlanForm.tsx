"use client";

import { useActionState } from "react";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { PlanFormState } from "./actions";

export function PlanForm({
  action,
  planId,
  defaultValues,
  isEdit,
}: {
  action: (state: PlanFormState, formData: FormData) => Promise<PlanFormState>;
  planId?: string;
  defaultValues?: {
    name: string;
    description: string;
    classesIncluded: number | null;
    durationDays: number;
    price: number;
    featured: boolean;
  };
  isEdit?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-4">
      {planId ? <input type="hidden" name="planId" value={planId} /> : null}

      <div>
        <Label htmlFor="name">Nombre</Label>
        <Input id="name" name="name" defaultValue={defaultValues?.name} required />
      </div>

      <div>
        <Label htmlFor="description">Descripción</Label>
        <Input id="description" name="description" defaultValue={defaultValues?.description} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="classesIncluded">Clases incluidas (vacío = ilimitado)</Label>
          <Input
            id="classesIncluded"
            name="classesIncluded"
            type="number"
            min={1}
            defaultValue={defaultValues?.classesIncluded ?? ""}
          />
        </div>
        <div>
          <Label htmlFor="durationDays">Duración (días)</Label>
          <Input
            id="durationDays"
            name="durationDays"
            type="number"
            min={1}
            defaultValue={defaultValues?.durationDays ?? 30}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="price">Precio (ARS)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          min={0}
          step="0.01"
          defaultValue={defaultValues?.price}
          required
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          name="featured"
          value="true"
          defaultChecked={defaultValues?.featured}
          className="h-4 w-4 rounded border-border"
        />
        Destacar como plan &quot;más elegido&quot;
      </label>

      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear plan"}
      </Button>
    </form>
  );
}
