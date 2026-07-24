import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-require-imports": "warn",
      "react/no-unescaped-entities": "warn",
      "react/jsx-key": "warn",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "warn",
      "prefer-const": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "public/sw.js",
    "app/menu/page.tsx.backup",
    "app/menu/page.tsx.old",
    "components/Header.tsx.broken",
  ]),
]);
