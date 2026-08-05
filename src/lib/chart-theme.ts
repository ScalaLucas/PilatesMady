// Paleta categórica derivada de la marca Mady (lavanda/dorado/verde-azulado/
// terracota), validada con el script de accesibilidad de la skill de dataviz
// (bandas de luminosidad OKLCH, piso de croma, separación CVD por pares
// adyacentes y piso de visión normal — ver docs internas de la sesión).
// Dos WARN quedaron documentados a propósito y se resuelven con
// etiquetas directas/leyenda, nunca con color solo:
//  - dorado por debajo de 3:1 de contraste sobre el fondo claro
//  - terracota↔verde-azulado en la banda 6–8 de separación CVD
export const CHART_COLORS_LIGHT = {
  violet: "#8a4fb0",
  gold: "#c6914a",
  teal: "#0f9483",
  terracotta: "#b3564f",
} as const;

export const CHART_COLORS_DARK = {
  violet: "#9b6bc7",
  gold: "#b98a3f",
  teal: "#1f9484",
  terracotta: "#c96b64",
} as const;

export const CATEGORICAL_ORDER = ["violet", "gold", "teal", "terracotta"] as const;

// Ink/chrome del gráfico — siguen los tokens de marca, no la paleta
// categórica (el texto nunca lleva el color de la serie).
export const CHART_INK = {
  gridline: "var(--color-border)",
  axis: "var(--color-muted-foreground)",
  text: "var(--color-muted-foreground)",
} as const;
