import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Sin nonces: los nonces obligan a que TODA la app se renderice en modo
// dinámico (sin SSG/ISR), lo cual no queremos. Sin nonce, Next.js necesita
// 'unsafe-inline' en script-src para sus propios scripts inline de arranque
// (hidratación, HMR en dev) — bloquearlo rompe la hidratación de React
// entero, no solo animaciones (aprendido de un bug real: con script-src sin
// 'unsafe-inline' la página se veía "vacía" porque ningún JS del cliente
// llegaba a correr). Es el mismo patrón que documenta la guía oficial de
// Next.js para CSP sin nonces. `form-action` incluye los dominios de
// Mercado Pago porque el checkout redirige el navegador ahí después de
// enviar el formulario de "Pagar online". `frame-src` incluye Google Maps
// porque la sección de ubicación embebe un iframe de google.com/maps.
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  font-src 'self';
  connect-src 'self';
  frame-src https://www.google.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self' https://www.mercadopago.com https://www.mercadopago.com.ar https://sandbox.mercadopago.com.ar;
  frame-ancestors 'none';
  ${isDev ? "" : "upgrade-insecure-requests;"}
`
  .replace(/\s{2,}/g, " ")
  .trim();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: cspHeader },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          ...(isDev
            ? []
            : [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
                },
              ]),
        ],
      },
    ];
  },
};

export default nextConfig;
