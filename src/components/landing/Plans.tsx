"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { buildWhatsAppLink, studio } from "@/lib/content/site";

export type PlanCardData = {
  id: string;
  name: string;
  description: string | null;
  classesIncluded: number | null;
  price: number;
  featured: boolean;
};

const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function Plans({ plans }: { plans: PlanCardData[] }) {
  return (
    <section id="planes" className="bg-secondary/40 py-20 sm:py-28">
      <Container className="flex flex-col items-center gap-14">
        <SectionHeading
          eyebrow="Planes y membresías"
          title="Elegí cuánto querés moverte"
          description={`Precios de referencia — confirmá el plan exacto por WhatsApp con ${studio.name}.`}
        />

        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={cn(
                "flex flex-col gap-5 rounded-2xl border p-7",
                plan.featured
                  ? "border-primary bg-card shadow-lg shadow-primary/15"
                  : "border-border bg-card"
              )}
            >
              {plan.featured ? (
                <span className="w-fit rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  Más elegido
                </span>
              ) : null}
              <div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              </div>
              <div>
                <span className="font-display text-3xl font-semibold text-foreground">
                  {priceFormatter.format(plan.price)}
                </span>
                <span className="text-sm text-muted-foreground"> / mes</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check size={16} className="text-primary" />
                {plan.classesIncluded
                  ? `${plan.classesIncluded} clases mensuales`
                  : "Clases ilimitadas"}
              </div>
              <LinkButton
                href={buildWhatsAppLink(
                  `Hola! Quiero sumarme al plan "${plan.name}" de Mady Pilates.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                variant={plan.featured ? "primary" : "secondary"}
                className="mt-2 justify-center"
              >
                Quiero este plan
              </LinkButton>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
