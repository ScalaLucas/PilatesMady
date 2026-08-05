import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const siteDescription =
  "Reservá tu clase de Pilates Reformer en Mady Pilates. Cupos limitados, profesoras especializadas y un sistema de turnos pensado para vos.";

export const metadata: Metadata = {
  // Placeholder hasta tener el dominio real — actualizar antes de desplegar.
  metadataBase: new URL("https://www.madypilates.com.ar"),
  title: {
    default: "Mady Pilates — Estudio de Pilates Reformer",
    template: "%s — Mady Pilates",
  },
  description: siteDescription,
  keywords: [
    "pilates reformer",
    "pilates",
    "Villa Luzuriaga",
    "Buenos Aires",
    "reserva de clases de pilates",
  ],
  openGraph: {
    title: "Mady Pilates — Estudio de Pilates Reformer",
    description: siteDescription,
    url: "https://www.madypilates.com.ar",
    siteName: "Mady Pilates",
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mady Pilates — Estudio de Pilates Reformer",
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
