"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { testimonials } from "@/lib/content/site";

export function Testimonials() {
  return (
    <section id="testimonios" className="py-20 sm:py-28">
      <Container className="flex flex-col items-center gap-14">
        <SectionHeading eyebrow="Opiniones" title="Lo que dice el Team Mady" />

        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, i) => (
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-7"
            >
              <Quote size={24} className="text-accent" />
              <blockquote className="text-sm leading-relaxed text-foreground">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="text-sm font-semibold text-muted-foreground">
                {testimonial.name}
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
