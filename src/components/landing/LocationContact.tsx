"use client";

import { motion } from "framer-motion";
import { MapPin, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { buildWhatsAppLink, defaultWhatsAppMessage, studio } from "@/lib/content/site";

export function LocationContact() {
  return (
    <section id="ubicacion" className="bg-secondary/40 py-20 sm:py-28">
      <Container className="flex flex-col items-center gap-14">
        <SectionHeading eyebrow="Ubicación" title="Te esperamos en el estudio" />

        <div className="grid w-full gap-8 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-2xl border border-border"
          >
            <iframe
              title="Ubicación de Mady Pilates"
              src={studio.mapEmbedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full lg:h-full"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col justify-center gap-6 rounded-2xl border border-border bg-card p-8"
          >
            <div className="flex items-start gap-3">
              <MapPin size={20} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">Dirección</p>
                <p className="text-sm text-muted-foreground">{studio.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle size={20} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">WhatsApp</p>
                <p className="text-sm text-muted-foreground">{studio.whatsappDisplay}</p>
              </div>
            </div>
            <LinkButton
              href={buildWhatsAppLink(defaultWhatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
              className="justify-center"
            >
              Escribirnos por WhatsApp
            </LinkButton>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
