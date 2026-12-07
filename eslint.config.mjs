import tseslint from "typescript-eslint";

// A string that touches invoices or customers (any case) and never mentions org_id.
const ORG_SQL = String.raw`/^(?![\s\S]*org_id)[\s\S]*\b(FROM|JOIN|UPDATE|INTO|from|join|update|into)\s+(invoices|customers)\b/`;

export default tseslint.config(
  { ignores: ["node_modules/**", ".next/**", "coverage/**", "artifacts/**", "next-env.d.ts"] },
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true }, projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "always"],
      "prefer-const": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "no-var": "error",
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": "allow-with-description", "ts-ignore": true, minimumDescriptionLength: 10 },
      ],
    },
  },
  {
    // Org scoping: every SQL string that reads or writes an org-owned table must name org_id.
    files: ["lib/**/*.ts", "app/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...["Literal", "TemplateElement"].map((type) => ({
          selector: `${type}[${type === "Literal" ? "value" : "value.raw"}=${ORG_SQL}]`,
          message: "SQL on invoices or customers must filter by org_id. A query without it is a data leak.",
        })),
      ],
    },
  },
  {
    // Pages, actions and routes reach the database only through the repo modules in lib/.
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["@/lib/db", "**/lib/db", "pg"], message: "Query through a lib/ repo function that takes orgId." }] },
      ],
    },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
);
