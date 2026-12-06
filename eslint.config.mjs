import tseslint from "typescript-eslint";


// Weak tests: a test that cannot fail, or only checks that "something" came back.
const testsAssert = {
  meta: { type: "problem", schema: [], messages: {
    none: "This test never calls expect(), so it cannot fail. Assert the specific outcome.",
  } },
  create(context) {
    const stack = [];
    const isTest = (n) =>
      n.callee.type === "Identifier" && (n.callee.name === "it" || n.callee.name === "test") && n.arguments.length >= 2;
    return {
      CallExpression(node) {
        if (isTest(node)) stack.push({ node, expects: 0 });
        else if (stack.length && node.callee.type === "Identifier" && node.callee.name === "expect") stack[stack.length - 1].expects++;
        else if (stack.length && node.callee.type === "MemberExpression" && node.callee.object.name === "expect") stack[stack.length - 1].expects++;
      },
      "CallExpression:exit"(node) {
        if (stack.length && stack[stack.length - 1].node === node) {
          const t = stack.pop();
          const fn = node.arguments[1];
          const isFn = fn.type === "ArrowFunctionExpression" || fn.type === "FunctionExpression";
          if (isFn && t.expects === 0) context.report({ node, messageId: "none" });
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
    plugins: { ledgerly: { rules: { "tests-assert": testsAssert } } },
    rules: {
      "ledgerly/tests-assert": "error",
      "no-restricted-syntax": [
        "error",
        { selector: "CallExpression[callee.object.name=/^(it|test|describe)$/][callee.property.name=/^(only|skip|todo)$/]", message: "Do not commit focused or skipped tests." },
        { selector: "CallExpression[callee.property.name=/^(toBeTruthy|toBeFalsy|toBeDefined|toBeUndefined)$/]", message: "Weak matcher: assert the exact value (toBe/toEqual), not truthiness or existence." },
        { selector: "CallExpression[callee.object.name='expect'][callee.property.name=/^(anything|any)$/]", message: "expect.anything()/any() accepts almost any value; assert the real one." },
        { selector: "CallExpression[callee.property.name='toThrow'][arguments.length=0]", message: "toThrow() with no argument passes on any error; name the expected error." },
      ],
    },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { process: "readonly", console: "readonly" } },
  },
);
