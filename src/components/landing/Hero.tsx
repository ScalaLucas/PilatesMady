"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { MiniWeekCalendar } from "./MiniWeekCalendar";
import { heroContent } from "@/lib/content/site";
import type { SampleDay } from "@/lib/content/site";

export function Hero({ week }: { week: SampleDay[] }) {
  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,var(--color-secondary),transparent)]"
      />

      <Container className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div className="flex flex-col items-start gap-6">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground"
          >
            {heroContent.eyebrow}
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            {heroContent.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-lg text-lg text-muted-foreground"
          >
            {heroContent.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-wrap gap-3"
          >
            <LinkButton href="/reservar" size="lg">
              {heroContent.primaryCta}
            </LinkButton>
            <LinkButton href="#por-que-mady" variant="secondary" size="lg">
              {heroContent.secondaryCta}
            </LinkButton>
          </motion.div>
        </div>

        <MiniWeekCalendar week={week} />
      </Container>
    </section>
  );
}
