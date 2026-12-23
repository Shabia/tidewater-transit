import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Only the kit layer may use the kit, so it can be swapped without touching the screens.
    files: ["**/*.{ts,tsx}"],
    ignores: ["components/ui/**", "theme/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["@mui/*", "@emotion/*"], message: "Use a component from components/ui instead." }] },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
