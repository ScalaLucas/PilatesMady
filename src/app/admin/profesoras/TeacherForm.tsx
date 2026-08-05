"use client";

import { useActionState } from "react";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { TeacherFormState } from "./actions";

export function TeacherForm({
  action,
  teacherId,
  defaultValues,
  isEdit,
}: {
  action: (state: TeacherFormState, formData: FormData) => Promise<TeacherFormState>;
  teacherId?: string;
  defaultValues?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    specialties: string;
    bio: string;
  };
  isEdit?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex max-w-lg flex-col gap-4">
      {teacherId ? <input type="hidden" name="teacherId" value={teacherId} /> : null}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="firstName">Nombre</Label>
          <Input id="firstName" name="firstName" defaultValue={defaultValues?.firstName} required />
        </div>
        <div>
          <Label htmlFor="lastName">Apellido</Label>
          <Input id="lastName" name="lastName" defaultValue={defaultValues?.lastName} required />
        </div>
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" defaultValue={defaultValues?.email} required />
      </div>

      <div>
        <Label htmlFor="phone">Teléfono</Label>
        <Input id="phone" name="phone" type="tel" defaultValue={defaultValues?.phone} />
      </div>

      <div>
        <Label htmlFor="specialties">Especialidad</Label>
        <Input
          id="specialties"
          name="specialties"
          defaultValue={defaultValues?.specialties}
          placeholder="Ej: Pilates Reformer"
        />
      </div>

      <div>
        <Label htmlFor="bio">Bio breve</Label>
        <Input id="bio" name="bio" defaultValue={defaultValues?.bio} />
      </div>

      <div>
        <Label htmlFor="password">{isEdit ? "Nueva contraseña (opcional)" : "Contraseña"}</Label>
        <Input id="password" name="password" type="password" minLength={8} required={!isEdit} />
      </div>

      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear profesora"}
      </Button>
    </form>
  );
}
