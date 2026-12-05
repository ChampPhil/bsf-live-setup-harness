import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

/** Route handlers (route.ts) and server-action files ("use server") under app/. */
export function handlerFiles(files: string[], read: (f: string) => string): string[] {
  return files.filter(
    (f) =>
      /\.ts$/.test(f) &&
      !/\.test\.ts$/.test(f) &&
      (/\/route\.ts$/.test(f) || /^\s*["']use server["']/.test(read(f))),
  );
}

/** Handlers that have no sibling `<name>.test.ts`. */
export function untested(handlers: string[], all: string[]): string[] {
  const set = new Set(all);
  return handlers.filter((f) => !set.has(f.replace(/\.ts$/, ".test.ts")));
}

describe("every route handler and server action ships with a test beside it", () => {
  it("flags a handler with no sibling test (bad example)", () => {
    const all = ["/a/app/x/route.ts", "/a/app/y/actions.ts", "/a/app/y/actions.test.ts"];
    const reads: Record<string, string> = { "/a/app/y/actions.ts": '"use server";\n', "/a/app/x/route.ts": "" };
    const found = handlerFiles(all, (f) => reads[f] ?? "");
    expect(untested(found, all)).toEqual(["/a/app/x/route.ts"]);
  });

  it("app/ has no untested handler", () => {
    const all = walk(join(root, "app"));
    const missing = untested(handlerFiles(all, (f) => readFileSync(f, "utf8")), all).map((f) => relative(root, f));
    expect(missing).toEqual([]);
  });
});
