import { query } from "./db";

/** Throws when the database cannot answer. Touches no org data. */
export async function pingDb(): Promise<void> {
  await query("SELECT 1");
}
