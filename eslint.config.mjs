import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Bootstrap plano de Node (CommonJS) para hosts que necesitan un
    // archivo .js de arranque en vez de un comando npm — no es parte del
    // código de la app, así que no aplican las reglas de TS/ESM.
    "server.js",
  ]),
]);

export default eslintConfig;
