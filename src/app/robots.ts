import type { MetadataRoute } from "next";

const SITE_URL = process.env.SITE_URL ?? "https://www.madypilates.com.ar";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Portales con datos personales y paneles de gestión: no deben
      // indexarse aunque alguien los enlace por error (también llevan
      // `noindex` en su metadata por si algún crawler ignora robots.txt).
      disallow: ["/admin", "/profesor", "/mi-cuenta", "/login", "/registro"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
