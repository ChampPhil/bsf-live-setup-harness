import tseslint from "typescript-eslint";


const TENANT_TABLES = /\b(invoices|customers|payments|email_log)\b/i;

/** Every SQL string that touches a tenant table must mention org_id. */
const orgScope = {
  rules: {
    "sql-has-org-id": {
      meta: { type: "problem", schema: [], messages: { missing: "SQL on a tenant table must be scoped by org_id (AGENTS.md: a query without it is a data leak)." } },
      create(context) {
        return {
          CallExpression(node) {
            if (node.callee.type !== "Identifier" || node.callee.name !== "query") return;
            const arg = node.arguments[0];
            let text = null;
            if (arg?.type === "Literal" && typeof arg.value === "string") text = arg.value;
            else if (arg?.type === "TemplateLiteral") text = arg.quasis.map((q) => q.value.cooked ?? "").join(" ");
            else if (arg !== undefined) text = context.sourceCode.getText(arg);
            if (text === null) return;
            const sql = text.includes("${") || arg.type === "Identifier" ? context.sourceCode.getText(arg) : text;
            if (TENANT_TABLES.test(sql) && !/\borg_id\b/.test(sql)) context.report({ node, messageId: "missing" });
          },
        };
      },
    },
  },
};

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
    files: ["**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts"],
    plugins: { "org-scope": orgScope },
    rules: { "org-scope/sql-has-org-id": "error" },
  },
  {
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ regex: "(^|/)lib/db$", importNames: ["query", "db"], message: "Pages and routes reach the database only through the org-scoped repo functions in lib/." }] }],
    },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
);
