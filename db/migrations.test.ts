import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Applied migrations are frozen: each one listed in the lock keeps its exact bytes, and a new file is numbered above them all.
const dir = new URL("./migrations/", import.meta.url);
const lockLines = readFileSync(new URL("./migrations.lock", import.meta.url), "utf8")
  .split("\n")
  .filter((l) => l.trim() !== "");
const locked = new Map<string, string>(
  lockLines.map((l): [string, string] => {
    const [sum = "", name = ""] = l.split(/\s+/);
    return [name, sum];
  }),
);
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

describe("db/migrations", () => {
  it("keeps every locked migration, unedited", () => {
    for (const [name, sum] of locked) {
      expect(files, `${name} was deleted`).toContain(name);
      const have = createHash("sha256").update(readFileSync(new URL(name, dir))).digest("hex");
      expect(have, `${name} was edited; add a new higher-numbered file instead`).toBe(sum);
    }
  });

  it("numbers every new migration above the locked ones", () => {
    const max = [...locked.keys()].sort().at(-1) ?? "";
    for (const f of files.filter((n) => !locked.has(n))) {
      expect(f, `${f} must look like 003_what_it_does.sql`).toMatch(/^\d{3}_[a-z0-9_]+\.sql$/);
      expect(f > max, `${f} must be numbered above ${max}`).toBe(true);
    }
  });
});
