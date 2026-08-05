"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { teachers } from "@/lib/content/site";

export function Teachers() {
  return (
    <section id="profesoras" className="py-20 sm:py-28">
      <Container className="flex flex-col items-center gap-14">
        <SectionHeading
          eyebrow="Profesoras"
          title="Team Mady"
          description="El vínculo con tu profesora es parte de la clase. Conocelas."
        />

        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher, i) => (
            <motion.div
              key={teacher.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary/25 to-accent/25 font-display text-2xl font-semibold text-primary">
                {teacher.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">{teacher.name}</h3>
                <p className="text-sm font-medium text-primary">{teacher.specialty}</p>
              </div>
              <p className="text-sm text-muted-foreground">{teacher.bio}</p>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
