import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "id-length": [
        "error",
        {
          min: 2,
          exceptions: ["i", "j", "k", "_"],
        },
      ],
      "id-denylist": [
        "error",
        "err",
        "res",
        "req",
        "ctx",
        "msg",
        "val",
        "tmp",
        "obj",
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
