import tseslint from "typescript-eslint";
import ledgerly from "./.factory/guardrails/eslint/ledgerly-plugin.mjs";

export default tseslint.config(
  { ignores: ["node_modules/**", ".next/**", "coverage/**", "artifacts/**", "next-env.d.ts"] },
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "always"],
      "prefer-const": "error",
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    // Guardrail: every query on org data names the organisation. Reviewed exceptions: recordPayment (the
    // payment webhook has no signed-in user) and the health check's count.
    files: ["lib/**/*.ts", "app/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts", "**/*.int.test.ts"],
    plugins: { ledgerly },
    rules: { "ledgerly/sql-names-org": ["error", { allowFunctions: ["recordPayment", "GET"] }] },
  },
  {
    // Guardrail: server actions and routes check the session first. Health, sign-in and the Stripe webhook are public.
    files: ["app/**/actions.ts", "app/**/route.ts"],
    ignores: ["app/api/health/**", "app/api/auth/**", "app/api/webhooks/stripe/**"],
    plugins: { ledgerly },
    rules: { "ledgerly/session-first": "error" },
  },
  {
    // Guardrail: money is whole cents. lib/money.ts is the one place that converts.
    files: ["lib/**/*.ts", "app/**/*.{ts,tsx}", "components/**/*.tsx"],
    ignores: ["lib/money.ts", "**/*.test.ts"],
    plugins: { ledgerly },
    rules: { "ledgerly/no-float-money": "error" },
  },
  {
    // Guardrail: only lib/ talks to Stripe and Resend or reads their secrets.
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts"],
    plugins: { ledgerly },
    rules: { "ledgerly/only-lib-talks-to-vendors": "error" },
  },
  {
    // Guardrail: feature folders under app/ do not import each other.
    files: ["app/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts"],
    plugins: { ledgerly },
    rules: { "ledgerly/no-cross-feature-imports": "error" },
  },
  {
    // Guardrail: 'use client' files read only NEXT_PUBLIC_ environment variables.
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"],
    plugins: { ledgerly },
    rules: { "ledgerly/client-env-public-only": "error" },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
);
