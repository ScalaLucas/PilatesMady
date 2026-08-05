"use client";

import { useState } from "react";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { ContactInfo } from "@/components/booking/types";

export function StepDatos({
  isLoggedIn,
  defaultName,
  defaultEmail,
  contact,
  onChangeContact,
  onBack,
  onContinue,
}: {
  isLoggedIn: boolean;
  defaultName?: string;
  defaultEmail?: string;
  contact: ContactInfo;
  onChangeContact: (contact: ContactInfo) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof ContactInfo>(key: K, value: ContactInfo[K]) {
    onChangeContact({ ...contact, [key]: value });
  }

  function handleContinue() {
    if (!isLoggedIn) {
      if (!contact.firstName || !contact.lastName || !contact.email || contact.password.length < 8) {
        setError("Completá nombre, apellido, email y una contraseña de al menos 8 caracteres.");
        return;
      }
    }
    setError(null);
    onContinue();
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-semibold text-foreground">Tus datos</h2>

      {isLoggedIn ? (
        <p className="text-sm text-muted-foreground">
          Reservando como <span className="font-medium text-foreground">{defaultName}</span> (
          {defaultEmail}).
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Creamos tu cuenta para que puedas ver y gestionar esta reserva después.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="firstName">Nombre</Label>
              <Input
                id="firstName"
                value={contact.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                autoComplete="given-name"
              />
            </div>
            <div>
              <Label htmlFor="lastName">Apellido</Label>
              <Input
                id="lastName"
                value={contact.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                autoComplete="family-name"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={contact.email}
              onChange={(e) => set("email", e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="phone">Teléfono (opcional)</Label>
            <Input
              id="phone"
              type="tel"
              value={contact.phone}
              onChange={(e) => set("phone", e.target.value)}
              autoComplete="tel"
            />
          </div>
          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              value={contact.password}
              onChange={(e) => set("password", e.target.value)}
              autoComplete="new-password"
              minLength={8}
            />
          </div>
        </>
      )}

      <div>
        <Label htmlFor="notes">Observaciones (opcional)</Label>
        <Input
          id="notes"
          value={contact.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="Ej: primera vez, alguna lesión a tener en cuenta..."
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack}>
          Atrás
        </Button>
        <Button type="button" onClick={handleContinue}>
          Continuar
        </Button>
      </div>
    </div>
  );
}
