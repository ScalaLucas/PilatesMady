"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Collapse } from "@/components/ui/Collapse";
import { cn } from "@/lib/utils";
import { faqs } from "@/lib/content/site";

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 sm:py-28">
      <Container className="flex flex-col items-center gap-14">
        <SectionHeading eyebrow="Preguntas frecuentes" title="Todo lo que querías saber" />

        <div className="w-full max-w-2xl divide-y divide-border rounded-2xl border border-border bg-card">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-foreground sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={cn(
                      "shrink-0 text-muted-foreground transition-transform",
                      isOpen && "rotate-180 text-primary"
                    )}
                  />
                </button>
                <Collapse open={isOpen}>
                  <p className="px-6 pb-5 text-sm text-muted-foreground">{faq.answer}</p>
                </Collapse>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
