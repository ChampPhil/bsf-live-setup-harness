import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const appDir = join(__dirname, "..", "app");

function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name === "page.tsx" ? [path] : [];
  });
}

/** Server pages compute what users read (totals, counts, who is signed in); a client page is exercised in the browser. */
function isServerPage(path: string): boolean {
  return !/^\s*["']use client["']/.test(readFileSync(path, "utf8"));
}

describe("page coverage", () => {
  it("every server page has a sibling page.test.ts", () => {
    const missing = pages(appDir)
      .filter(isServerPage)
      .filter((path) => {
        try {
          statSync(path.replace(/page\.tsx$/, "page.test.ts"));
          return false;
        } catch {
          return true;
        }
      })
      .map((path) => relative(join(appDir, ".."), path));
    expect(missing, "add a page.test.ts next to each of these pages that asserts what it renders").toEqual([]);
  });
});
