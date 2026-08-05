// Contenido editable de la landing. Toda la copy "de ejemplo" vive acá para
// que reemplazar textos, precios, profesoras y testimonios reales sea
// cuestión de editar este archivo, no de tocar los componentes.

export const studio = {
  name: "Mady Pilates",
  tagline: "Centro de estudio de Pilates Reformer",
  instagramHandle: "mady_pilates",
  instagramUrl: "https://www.instagram.com/mady_pilates/",
  address: "Dr. Ignacio Arieta 293, B1754 Villa Luzuriaga, Buenos Aires",
  // Formato internacional para WhatsApp (AR: 549 + código de área + número).
  // Verificar que corresponda a un número de WhatsApp Business activo.
  whatsappNumber: "5491121705609",
  whatsappDisplay: "011 2170-5609",
  mapEmbedSrc:
    "https://www.google.com/maps?q=" +
    encodeURIComponent(
      "Dr. Ignacio Arieta 293, B1754 Villa Luzuriaga, Buenos Aires"
    ) +
    "&output=embed",
} as const;

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${studio.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const defaultWhatsAppMessage =
  "Hola! Quiero reservar una clase en Mady Pilates 💜";

export const navLinks = [
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#por-que-mady", label: "Por qué Mady" },
  { href: "#profesoras", label: "Profesoras" },
  { href: "#planes", label: "Planes" },
  { href: "#testimonios", label: "Opiniones" },
  { href: "#faq", label: "Preguntas" },
  { href: "#ubicacion", label: "Ubicación" },
] as const;

export const heroContent = {
  eyebrow: "Pilates Reformer · Cupos limitados",
  title: "Tu lugar en la clase, reservado en 30 segundos",
  subtitle:
    "Dejá de coordinar por WhatsApp mensaje por mensaje. Elegí día y horario, reservá tu clase de Reformer y listo — nosotras te confirmamos al instante.",
  primaryCta: "Reservar clase",
  secondaryCta: "Conocer el estudio",
};

// Datos de ejemplo para la vista previa del calendario del hero.
// En la Etapa 3 (motor de reservas) esto se reemplaza por clases reales
// consultadas a ClassOccurrence — el componente ya está armado para recibir
// esa misma forma de datos.
export type SampleSlot = {
  time: string;
  label: string;
  spotsLeft: number;
  capacity: number;
};

export type SampleDay = {
  day: string;
  date: string;
  slots: SampleSlot[];
};

export const sampleWeek: SampleDay[] = [
  {
    day: "Lun",
    date: "28",
    slots: [
      { time: "08:00", label: "Reformer", spotsLeft: 2, capacity: 8 },
      { time: "18:00", label: "Reformer", spotsLeft: 0, capacity: 8 },
    ],
  },
  {
    day: "Mar",
    date: "29",
    slots: [
      { time: "09:00", label: "Reformer", spotsLeft: 4, capacity: 8 },
      { time: "19:00", label: "Reformer", spotsLeft: 1, capacity: 8 },
    ],
  },
  {
    day: "Mié",
    date: "30",
    slots: [
      { time: "08:00", label: "Reformer", spotsLeft: 3, capacity: 8 },
      { time: "18:00", label: "Reformer", spotsLeft: 5, capacity: 8 },
    ],
  },
  {
    day: "Jue",
    date: "31",
    slots: [
      { time: "09:00", label: "Reformer", spotsLeft: 0, capacity: 8 },
      { time: "19:00", label: "Reformer", spotsLeft: 2, capacity: 8 },
    ],
  },
  {
    day: "Vie",
    date: "01",
    slots: [{ time: "08:00", label: "Reformer", spotsLeft: 6, capacity: 8 }],
  },
];

export const steps = [
  {
    title: "Elegí tu clase",
    description: "Reformer, día y horario que te queden cómodos.",
  },
  {
    title: "Reservá en un clic",
    description: "Sin llamadas ni esperar respuesta: el cupo queda tuyo al instante.",
  },
  {
    title: "Recibí la confirmación",
    description: "Te llega por WhatsApp y email, con todos los datos de la clase.",
  },
  {
    title: "Vení a moverte",
    description: "Si algo cambia, cancelás o reprogramás desde tu cuenta, sin vueltas.",
  },
];

export const differentiators = [
  {
    title: "Reformer, no colchoneta",
    description:
      "Trabajamos con máquinas reformer: más control, más resultados, clases técnicas de verdad.",
  },
  {
    title: "Grupos reducidos",
    description:
      "Cupos limitados por clase para que cada alumna reciba corrección personalizada.",
  },
  {
    title: "Team Mady",
    description:
      "Una comunidad chica y cercana, no un gimnasio anónimo — acá te conocemos por tu nombre.",
  },
  {
    title: "Profesoras especializadas",
    description:
      "Formación específica en pilates reformer, no instructoras genéricas de fitness.",
  },
];

// Placeholder — reemplazar con las profesoras reales del estudio (nombre,
// foto, especialidad). La estructura ya matchea el modelo User (role=PROFESOR).
export const teachers = [
  {
    name: "Profesora 1",
    specialty: "Pilates Reformer",
    bio: "Bio breve de presentación — completar con la info real.",
  },
  {
    name: "Profesora 2",
    specialty: "Pilates Reformer",
    bio: "Bio breve de presentación — completar con la info real.",
  },
  {
    name: "Profesora 3",
    specialty: "Pilates Reformer",
    bio: "Bio breve de presentación — completar con la info real.",
  },
];

// Los planes ya no son contenido estático: viven en la tabla Plan
// (sembrados en prisma/seed.ts) y se consultan vía
// src/server/services/membership.ts#getActivePlans.

// Placeholder — reemplazar con testimonios reales de alumnas.
export const testimonials = [
  {
    name: "Alumna Mady",
    quote:
      "Reservar mi clase me lleva 30 segundos y ya no tengo que esperar que me contesten el WhatsApp para saber si hay lugar.",
  },
  {
    name: "Alumna Mady",
    quote:
      "Se nota que las profes son especialistas en reformer, no es una clase de gimnasio más.",
  },
  {
    name: "Alumna Mady",
    quote: "El grupo es chico y eso hace toda la diferencia en la corrección postural.",
  },
];

export const galleryImages = [
  { src: "/images/gallery/estudio.png", alt: "Vista general del estudio Mady Pilates" },
  { src: "/images/gallery/equipamiento-reformer.png", alt: "Máquina de pilates reformer" },
  { src: "/images/gallery/team-mady.png", alt: "Alumna practicando pilates reformer" },
  { src: "/images/gallery/clase-grupal.png", alt: "Clase grupal de pilates reformer" },
  { src: "/images/gallery/detalle-espacio.png", alt: "Detalle de la decoración del estudio" },
  { src: "/images/gallery/comunidad.png", alt: "Alumnas del estudio conversando" },
];

export const faqs = [
  {
    question: "¿Necesito experiencia previa en pilates?",
    answer:
      "No, las clases se adaptan a tu nivel. Muchas alumnas empiezan sin haber hecho reformer antes.",
  },
  {
    question: "¿Qué pasa si no puedo ir a una clase reservada?",
    answer:
      "Podés cancelar o reprogramar desde tu cuenta hasta unas horas antes, sin perder la clase de tu plan.",
  },
  {
    question: "¿Cómo pago el plan?",
    answer:
      "Vas a poder pagar online desde la plataforma. Mientras tanto, coordinamos el pago por WhatsApp.",
  },
  {
    question: "¿Qué pasa si la clase está completa?",
    answer:
      "Te anotás en la lista de espera y, si se libera un cupo, te avisamos automáticamente para que confirmes.",
  },
];
