import { studio } from "@/lib/content/site";

const SITE_URL = process.env.SITE_URL ?? "https://www.madypilates.com.ar";

// Datos propios y fijos (sin input de usuario) — seguro de inyectar como
// JSON-LD para que buscadores muestren dirección, teléfono y horario en los
// resultados (rich snippet de negocio local).
const structuredData = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: studio.name,
  description:
    "Estudio de Pilates Reformer en Villa Luzuriaga, Buenos Aires. Reservá tu clase online.",
  url: SITE_URL,
  telephone: `+${studio.whatsappNumber}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Dr. Ignacio Arieta 293",
    addressLocality: "Villa Luzuriaga",
    addressRegion: "Buenos Aires",
    postalCode: "B1754",
    addressCountry: "AR",
  },
  sameAs: [studio.instagramUrl],
};

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
