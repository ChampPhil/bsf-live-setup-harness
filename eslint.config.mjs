import tseslint from "typescript-eslint";

// A test that only proves something is absent passes on empty output. Every
// `it` that asserts a negative (`expect(x).not...`) must also assert a positive.
const requirePositiveAssertion = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      missing: "This test only asserts what is absent. Also assert the expected item is present (e.g. the row you do want).",
    },
  },
  create(context) {
    const stack = [];
    const isTestCall = (node) =>
      node.callee.type === "Identifier" && (node.callee.name === "it" || node.callee.name === "test");
    const isNegated = (node) => {
      for (let m = node.callee; m && m.type === "MemberExpression"; m = m.object) {
        if (m.property.type === "Identifier" && m.property.name === "not") return true;
      }
      return false;
    };
    const rootsAtExpect = (node) => {
      let c = node.callee;
      while (c.type === "MemberExpression" || c.type === "CallExpression") {
        if (c.type === "CallExpression") c = c.callee;
        else c = c.object;
      }
      return c.type === "Identifier" && c.name === "expect";
    };
    return {
      CallExpression(node) {
        if (isTestCall(node)) {
          stack.push({ node, positive: false, negative: false });
          return;
        }
        const top = stack[stack.length - 1];
        if (!top || node.callee.type !== "MemberExpression" || !rootsAtExpect(node)) return;
        if (node.callee.object.type === "CallExpression" && node.callee.object.callee.name === "expect") {
          top.positive = true; // expect(x).toBe(...)
        } else if (isNegated(node)) {
          top.negative = true;
        } else {
          top.positive = true;
        }
      },
      "CallExpression:exit"(node) {
        if (stack.length && stack[stack.length - 1].node === node) {
          const t = stack.pop();
          if (t.negative && !t.positive) context.report({ node, messageId: "missing" });
        }
      },
    };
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
    files: ["**/*.test.{ts,tsx}"],
    plugins: { ledgerly: { rules: { "require-positive-assertion": requirePositiveAssertion } } },
    rules: { "ledgerly/require-positive-assertion": "error" },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
);
