import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/static-components": "off",
    },
  },
  globalIgnores([
      "node_modules/**",
      ".next/**",
      ".next-corrupt*/**",
      ".open-next/**",
      "out/**",
      "build/**",
      "scripts/**",
      "public/vendor/**",
      "next-env.d.ts",
  ]),
]);

export default eslintConfig;
