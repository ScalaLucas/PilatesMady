import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STEP_LABELS } from "./types";

export function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <ol className="flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-3">
      {STEP_LABELS.map((label, index) => {
        const step = index + 1;
        const isDone = step < currentStep;
        const isCurrent = step === currentStep;

        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                isDone && "bg-primary text-primary-foreground",
                isCurrent && "bg-primary/15 text-primary ring-2 ring-primary",
                !isDone && !isCurrent && "bg-muted text-muted-foreground"
              )}
            >
              {isDone ? <Check size={14} /> : step}
            </span>
            <span
              className={cn(
                "hidden text-xs font-medium sm:inline",
                isCurrent ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {label}
            </span>
            {step < STEP_LABELS.length ? (
              <span className="hidden h-px w-4 bg-border sm:inline-block" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
