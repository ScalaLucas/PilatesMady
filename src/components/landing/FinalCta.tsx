"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { studio } from "@/lib/content/site";

export function FinalCta() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center gap-6 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-secondary to-accent/10 px-8 py-16 text-center"
        >
          <h2 className="font-display max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Tu próxima clase de Reformer te está esperando
          </h2>
          <p className="max-w-md text-muted-foreground">
            Sumate al {studio.name} y dejá que nosotras nos encarguemos del resto.
          </p>
          <LinkButton href="/reservar" size="lg">
            Reservar clase
          </LinkButton>
        </motion.div>
      </Container>
    </section>
  );
}
