import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  globalIgnores([
    // Arquivos ignorados pelo Next.js.
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // Contratos gerados pelo Prisma.
    "src/prisma/contract.d.ts",
    "migrations/**/contract.d.ts",
  ]),
]);

export default eslintConfig;
