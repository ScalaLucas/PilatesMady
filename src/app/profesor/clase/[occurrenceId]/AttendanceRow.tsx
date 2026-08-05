"use client";

import { useActionState, useState } from "react";
import { cn } from "@/lib/utils";
import { markAttendanceAction } from "./actions";
import type { AttendanceStatus } from "@/generated/prisma/client";

const STATUS_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: "PRESENTE", label: "Asistió" },
  { value: "AUSENTE", label: "Ausente" },
  { value: "CANCELO", label: "Canceló" },
  { value: "REPROGRAMO", label: "Reprogramó" },
];

export function AttendanceRow({
  occurrenceId,
  bookingId,
  studentName,
  studentPhone,
  currentStatus,
  currentNotes,
}: {
  occurrenceId: string;
  bookingId: string;
  studentName: string;
  studentPhone: string | null;
  currentStatus: AttendanceStatus | null;
  currentNotes: string | null;
}) {
  const [state, formAction, pending] = useActionState(markAttendanceAction, undefined);
  const [selected, setSelected] = useState<AttendanceStatus | null>(currentStatus);
  const [notes, setNotes] = useState(currentNotes ?? "");

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-foreground">{studentName}</p>
          {studentPhone ? <p className="text-sm text-muted-foreground">{studentPhone}</p> : null}
        </div>
      </div>

      <form action={formAction} className="flex flex-col gap-3">
        <input type="hidden" name="bookingId" value={bookingId} />
        <input type="hidden" name="occurrenceId" value={occurrenceId} />
        <input type="hidden" name="status" value={selected ?? ""} />

        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSelected(option.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                selected === option.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <input
          name="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Observaciones (opcional)"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />

        {state?.error ? <p className="text-xs text-destructive">{state.error}</p> : null}

        <button
          type="submit"
          disabled={pending || !selected}
          className="w-fit rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
        >
          {pending ? "Guardando..." : "Guardar"}
        </button>
      </form>
    </li>
  );
}
