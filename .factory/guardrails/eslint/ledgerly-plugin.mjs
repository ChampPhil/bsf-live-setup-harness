// Ledgerly's own ESLint rules. Each one backs a static guardrail in ../guardrails.yaml.

const ORG_TABLES = /\b(?:FROM|JOIN|UPDATE|INTO)\s+(?:invoices|customers|payments|email_log)\b/i;
const VENDOR_IMPORT = /^(?:stripe|resend)(?:\/|$)/;
const VENDOR_ENV = new Set(["STRIPE_SECRET_KEY", "RESEND_API_KEY", "DATABASE_URL"]);
const SESSION_CALLS = new Set(["requireUser", "getServerSession"]);
const ROUTE_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);

function literalText(node) {
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  if (node.type === "TemplateLiteral") return node.quasis.map((q) => q.value.cooked ?? "").join(" ");
  return null;
}

function enclosingFunctionNames(node) {
  const names = [];
  for (let n = node.parent; n; n = n.parent) {
    if (n.type === "FunctionDeclaration" && n.id) names.push(n.id.name);
  }
  return names;
}

const sqlNamesOrg = {
  meta: {
    type: "problem",
    schema: [{ type: "object", properties: { allowFunctions: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
    messages: { missing: "SQL on org data must filter by org_id (reviewed exceptions are listed in eslint.config.mjs)." },
  },
  create(context) {
    const allowed = new Set(context.options[0]?.allowFunctions ?? []);
    function check(node) {
      const text = literalText(node);
      if (text === null || !ORG_TABLES.test(text) || /\borg_id\b/i.test(text)) return;
      if (enclosingFunctionNames(node).some((name) => allowed.has(name))) return;
      context.report({ node, messageId: "missing" });
    }
    return {
      Literal: check,
      TemplateLiteral(node) {
        // A SELECT shared through a constant is checked where it is used with its WHERE clause.
        if (node.parent.type === "VariableDeclarator") return;
        check(node);
      },
    };
  },
};

const sessionFirst = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      first: "Call requireUser or getServerSession as the first statement, before reading input or touching data.",
      org: "Take the org from the session, never from form data.",
    },
  },
  create(context) {
    const src = context.sourceCode;
    const isServerFile = src.ast.body.some((s) => s.type === "ExpressionStatement" && s.directive === "use server");
    const isRoute = /(?:^|[\\/])route\.ts$/.test(context.filename);
    function hasSessionCall(stmt) {
      let found = false;
      const walk = (n) => {
        if (found || !n || typeof n.type !== "string") return;
        if (n.type === "CallExpression" && n.callee.type === "Identifier" && SESSION_CALLS.has(n.callee.name)) { found = true; return; }
        for (const k of Object.keys(n)) {
          if (k === "parent") continue;
          const v = n[k];
          if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") walk(v);
        }
      };
      walk(stmt);
      return found;
    }
    function checkFn(fn, nameNode) {
      if (fn.body?.type !== "BlockStatement") return context.report({ node: nameNode, messageId: "first" });
      const first = fn.body.body[0];
      if (first === undefined || !hasSessionCall(first)) context.report({ node: nameNode, messageId: "first" });
    }
    return {
      ExportNamedDeclaration(node) {
        const d = node.declaration;
        if (!d) return;
        if (d.type === "FunctionDeclaration" && d.id) {
          if (isServerFile || (isRoute && ROUTE_METHODS.has(d.id.name))) checkFn(d, d.id);
        } else if (d.type === "VariableDeclaration") {
          for (const v of d.declarations) {
            const f = v.init;
            if (v.id.type === "Identifier" && f && (f.type === "ArrowFunctionExpression" || f.type === "FunctionExpression")
              && (isServerFile || (isRoute && ROUTE_METHODS.has(v.id.name)))) checkFn(f, v.id);
          }
        }
      },
      CallExpression(node) {
        if (!isServerFile && !isRoute) return;
        const c = node.callee;
        if (c.type === "MemberExpression" && c.property.type === "Identifier" && c.property.name === "get") {
          const arg = node.arguments[0];
          if (arg && arg.type === "Literal" && typeof arg.value === "string" && /org/i.test(arg.value)) context.report({ node, messageId: "org" });
        }
      },
    };
  },
};

const noFloatMoney = {
  meta: { type: "problem", schema: [], messages: { float: "Money is whole cents. Convert only in lib/money.ts." } },
  create(context) {
    const isHundred = (n) => n.type === "Literal" && n.value === 100;
    return {
      CallExpression(node) {
        const c = node.callee;
        if (c.type === "Identifier" && c.name === "parseFloat") context.report({ node, messageId: "float" });
        if (c.type === "MemberExpression" && c.property.type === "Identifier" && (c.property.name === "toFixed" || c.property.name === "parseFloat")) {
          context.report({ node, messageId: "float" });
        }
      },
      BinaryExpression(node) {
        if ((node.operator === "*" && (isHundred(node.left) || isHundred(node.right))) || (node.operator === "/" && isHundred(node.right))) {
          context.report({ node, messageId: "float" });
        }
      },
    };
  },
};

const onlyLibTalksToVendors = {
  meta: { type: "problem", schema: [], messages: { vendor: "Only lib/ may import stripe or resend or read their secrets. Go through lib/." } },
  create(context) {
    return {
      ImportDeclaration(node) {
        if (VENDOR_IMPORT.test(String(node.source.value))) context.report({ node, messageId: "vendor" });
      },
      MemberExpression(node) {
        const o = node.object;
        const isEnv = o.type === "MemberExpression" && o.object.type === "Identifier" && o.object.name === "process"
          && o.property.type === "Identifier" && o.property.name === "env";
        if (!isEnv) return;
        const key = node.computed ? (node.property.type === "Literal" ? String(node.property.value) : "") : node.property.name;
        if (VENDOR_ENV.has(key)) context.report({ node, messageId: "vendor" });
      },
    };
  },
};

const APP_FEATURE = /(?:^|[\\/])app[\\/]([^\\/]+)[\\/]/;

// The folder directly under app/ that an import points into, or null when it points outside app/ or at a file directly in app/.
function targetFeature(filename, source) {
  let spec = String(source);
  if (spec.startsWith("@/")) spec = spec.slice(2);
  else if (spec.startsWith(".")) {
    const dir = filename.replace(/\\/g, "/").replace(/\/[^/]*$/, "");
    const parts = `${dir}/${spec}`.split("/");
    const out = [];
    for (const p of parts) {
      if (p === "..") out.pop();
      else if (p !== "." && p !== "") out.push(p);
    }
    spec = out.join("/");
  } else return null;
  const m = /(?:^|\/)app\/([^/]+)\/.+/.exec(spec) ?? /(?:^|\/)app\/([^/]+)$/.exec(spec);
  return m ? m[1] : null;
}

const noCrossFeatureImports = {
  meta: { type: "problem", schema: [], messages: { cross: "A folder under app/ must not import from another folder under app/. Put shared code in lib/ or components/." } },
  create(context) {
    // Examples are checked from a temporary file, so a first-line comment "// in app/<feature>/..." stands in for the path.
    const hint = /^\/\/ in (app\/[^\s]+)/.exec(context.sourceCode.text);
    const filename = APP_FEATURE.test(context.filename.replace(/\\/g, "/")) || !hint ? context.filename : hint[1];
    const m = APP_FEATURE.exec(filename.replace(/\\/g, "/"));
    if (!m) return {};
    const own = m[1];
    const check = (node, source) => {
      const target = targetFeature(filename, source);
      if (target !== null && target !== own) context.report({ node, messageId: "cross" });
    };
    return {
      ImportDeclaration: (node) => check(node, node.source.value),
      ExportAllDeclaration: (node) => check(node, node.source.value),
      ExportNamedDeclaration: (node) => { if (node.source) check(node, node.source.value); },
      ImportExpression: (node) => { if (node.source.type === "Literal") check(node, node.source.value); },
    };
  },
};

const noServerEnvInClient = {
  meta: { type: "problem", schema: [], messages: { env: "A 'use client' file may only read environment variables that start with NEXT_PUBLIC_." } },
  create(context) {
    const isClient = context.sourceCode.ast.body.some((s) => s.type === "ExpressionStatement" && s.directive === "use client");
    if (!isClient) return {};
    return {
      MemberExpression(node) {
        const o = node.object;
        const isEnv = o.type === "MemberExpression" && o.object.type === "Identifier" && o.object.name === "process"
          && o.property.type === "Identifier" && o.property.name === "env";
        if (!isEnv) return;
        const key = node.computed ? (node.property.type === "Literal" ? String(node.property.value) : "") : node.property.name;
        if (!key.startsWith("NEXT_PUBLIC_")) context.report({ node, messageId: "env" });
      },
    };
  },
};

export default {
  meta: { name: "ledgerly" },
  rules: {
    "sql-names-org": sqlNamesOrg,
    "session-first": sessionFirst,
    "no-float-money": noFloatMoney,
    "only-lib-talks-to-vendors": onlyLibTalksToVendors,
    "no-cross-feature-imports": noCrossFeatureImports,
    "no-server-env-in-client": noServerEnvInClient,
  },
};
