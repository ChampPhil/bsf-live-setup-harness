import tseslint from "typescript-eslint";
import ledgerly from "./eslint/ledgerly-plugin.mjs";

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
    // Guardrail: every query on org data names the organisation. Reviewed exception: recordPayment (the
    // payment webhook has no signed-in user).
    files: ["lib/**/*.ts", "app/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts", "**/*.int.test.ts"],
    plugins: { ledgerly },
    rules: { "ledgerly/sql-names-org": ["error", { allowFunctions: ["recordPayment"] }] },
  },
  {
    // Reviewed exception: the health check counts invoices across all orgs and has no signed-in user.
    // Scoped to this one file so no other GET handler can skip org_id.
    files: ["app/api/health/route.ts"],
    plugins: { ledgerly },
    rules: { "ledgerly/sql-names-org": ["error", { allowFunctions: ["GET"] }] },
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
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
);
