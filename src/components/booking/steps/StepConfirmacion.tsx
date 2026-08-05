"use client";

import { useActionState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button, LinkButton } from "@/components/ui/Button";
import { confirmBookingAction } from "@/app/reservar/actions";
import { buildWhatsAppLink } from "@/lib/content/site";
import type { WizardSelection } from "@/components/booking/types";

export function StepConfirmacion({
  selection,
  isLoggedIn,
  onBack,
}: {
  selection: WizardSelection;
  isLoggedIn: boolean;
  onBack: () => void;
}) {
  const [state, formAction, pending] = useActionState(confirmBookingAction, undefined);
  const isFull = (selection.spotsLeft ?? 1) === 0;

  if (state?.success) {
    const whatsappMessage = state.joinedWaitlist
      ? `Hola! Me anoté en la lista de espera para ${selection.disciplineName} del ${selection.date} (${selection.occurrenceLabel}).`
      : `Hola! Reservé una clase de ${selection.disciplineName} el ${selection.date} (${selection.occurrenceLabel}).`;

    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <h2 className="font-display text-2xl font-semibold text-foreground">
          {state.joinedWaitlist ? "¡Listo, quedaste en lista de espera!" : "¡Reserva confirmada!"}
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          {state.joinedWaitlist
            ? "Si se libera un lugar te va a aparecer en tu cuenta para que lo confirmes."
            : "Ya podés ver el detalle de tu clase en tu cuenta."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton href="/mi-cuenta">Ir a mi cuenta</LinkButton>
          <LinkButton
            href={buildWhatsAppLink(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
          >
            Avisar por WhatsApp
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <h2 className="font-display text-xl font-semibold text-foreground">Confirmá tu reserva</h2>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Disciplina</dt>
        <dd className="text-foreground">{selection.disciplineName}</dd>
        <dt className="text-muted-foreground">Profesora</dt>
        <dd className="text-foreground">{selection.teacherName}</dd>
        <dt className="text-muted-foreground">Sede</dt>
        <dd className="text-foreground">{selection.locationName}</dd>
        <dt className="text-muted-foreground">Fecha</dt>
        <dd className="text-foreground">
          {selection.date
            ? format(new Date(`${selection.date}T00:00:00`), "EEEE d 'de' MMMM", { locale: es })
            : ""}
        </dd>
        <dt className="text-muted-foreground">Horario</dt>
        <dd className="text-foreground">{selection.occurrenceLabel}</dd>
      </dl>

      {isFull ? (
        <p className="rounded-lg bg-accent/15 px-4 py-3 text-sm text-accent-foreground">
          Esta clase está completa. Al confirmar, quedás en la lista de espera y te avisamos si
          se libera un lugar.
        </p>
      ) : null}

      <input type="hidden" name="occurrenceId" value={selection.occurrenceId ?? ""} />
      <input type="hidden" name="notes" value={selection.contact.notes} />
      {isFull ? <input type="hidden" name="joinWaitlist" value="true" /> : null}
      {!isLoggedIn ? (
        <>
          <input type="hidden" name="firstName" value={selection.contact.firstName} />
          <input type="hidden" name="lastName" value={selection.contact.lastName} />
          <input type="hidden" name="email" value={selection.contact.email} />
          <input type="hidden" name="phone" value={selection.contact.phone} />
          <input type="hidden" name="password" value={selection.contact.password} />
        </>
      ) : null}

      {state?.error ? (
        <p className="text-sm text-destructive">
          {state.error}
          {state.existingAccount ? (
            <>
              {" "}
              <a href="/login" className="font-medium underline">
                Iniciá sesión
              </a>{" "}
              y volvé a intentar.
            </>
          ) : null}
        </p>
      ) : null}

      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onBack} disabled={pending}>
          Atrás
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Confirmando..." : isFull ? "Anotarme en lista de espera" : "Confirmar reserva"}
        </Button>
      </div>
    </form>
  );
}
