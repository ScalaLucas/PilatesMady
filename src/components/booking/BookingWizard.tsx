"use client";

import { useState } from "react";
import { StepIndicator } from "./StepIndicator";
import { StepDiscipline } from "./steps/StepDiscipline";
import { StepTeacher } from "./steps/StepTeacher";
import { StepLocation } from "./steps/StepLocation";
import { StepDate } from "./steps/StepDate";
import { StepTime } from "./steps/StepTime";
import { StepDatos } from "./steps/StepDatos";
import { StepConfirmacion } from "./steps/StepConfirmacion";
import { EMPTY_CONTACT, type WizardSelection } from "./types";

export function BookingWizard({
  isLoggedIn,
  defaultName,
  defaultEmail,
}: {
  isLoggedIn: boolean;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [step, setStep] = useState(1);
  const [selection, setSelection] = useState<WizardSelection>({ contact: EMPTY_CONTACT });

  function update(partial: Partial<WizardSelection>) {
    setSelection((prev) => ({ ...prev, ...partial }));
  }

  function goTo(nextStep: number) {
    setStep(nextStep);
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <StepIndicator currentStep={step} />

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        {step === 1 && (
          <StepDiscipline
            onSelect={(discipline) => {
              update({ disciplineId: discipline.id, disciplineName: discipline.name });
              goTo(2);
            }}
          />
        )}

        {step === 2 && (
          <StepTeacher
            selection={selection}
            onBack={() => goTo(1)}
            onSelect={(teacher) => {
              update({ teacherId: teacher.id, teacherName: teacher.name ?? "" });
              goTo(3);
            }}
          />
        )}

        {step === 3 && (
          <StepLocation
            selection={selection}
            onBack={() => goTo(2)}
            onSelect={(location) => {
              update({ locationId: location.id, locationName: location.name });
              goTo(4);
            }}
          />
        )}

        {step === 4 && (
          <StepDate
            selection={selection}
            onBack={() => goTo(3)}
            onSelect={(date) => {
              update({ date });
              goTo(5);
            }}
          />
        )}

        {step === 5 && (
          <StepTime
            selection={selection}
            onBack={() => goTo(4)}
            onSelect={(occurrence) => {
              update({
                occurrenceId: occurrence.id,
                occurrenceLabel: occurrence.label,
                spotsLeft: occurrence.spotsLeft,
              });
              goTo(6);
            }}
          />
        )}

        {step === 6 && (
          <StepDatos
            isLoggedIn={isLoggedIn}
            defaultName={defaultName}
            defaultEmail={defaultEmail}
            contact={selection.contact}
            onChangeContact={(contact) => update({ contact })}
            onBack={() => goTo(5)}
            onContinue={() => goTo(7)}
          />
        )}

        {step === 7 && (
          <StepConfirmacion selection={selection} isLoggedIn={isLoggedIn} onBack={() => goTo(6)} />
        )}
      </div>
    </div>
  );
}
