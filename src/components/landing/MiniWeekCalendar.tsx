"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { SampleDay } from "@/lib/content/site";

function availabilityStyle(spotsLeft: number) {
  if (spotsLeft === 0) {
    return "border-border bg-muted text-muted-foreground";
  }
  if (spotsLeft <= 2) {
    return "border-accent/40 bg-accent/15 text-accent-foreground";
  }
  return "border-primary/25 bg-primary/10 text-primary";
}

export function MiniWeekCalendar({ week }: { week: SampleDay[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
      className="w-full rounded-3xl border border-border bg-card/90 p-4 shadow-xl shadow-primary/10 backdrop-blur sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Próximos cupos</p>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Reformer
        </span>
      </div>

      {week.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Escribinos y te contamos los próximos horarios disponibles.
        </p>
      ) : (
        <div
          className="grid gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${week.length}, minmax(0, 1fr))` }}
        >
          {week.map((day, i) => (
            <motion.div
              key={`${day.day}-${day.date}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 + i * 0.06 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="text-center">
                <p className="text-xs font-medium capitalize text-muted-foreground">{day.day}</p>
                <p className="font-display text-lg font-semibold text-foreground">{day.date}</p>
              </div>
              <div className="flex w-full flex-col gap-1.5">
                {day.slots.map((slot) => (
                  <div
                    key={slot.time}
                    className={cn(
                      "rounded-lg border px-1.5 py-1.5 text-center text-[11px] font-medium leading-tight sm:text-xs",
                      availabilityStyle(slot.spotsLeft)
                    )}
                  >
                    <div>{slot.time}</div>
                    <div className="text-[10px] opacity-80">
                      {slot.spotsLeft === 0 ? "Completo" : `${slot.spotsLeft} lugares`}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Link
        href="/reservar"
        className="mt-4 block text-center text-xs font-semibold text-primary hover:underline"
      >
        Ver todos los horarios y reservar →
      </Link>
    </motion.div>
  );
}
