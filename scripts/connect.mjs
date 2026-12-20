// Opens a pg client, retrying while the database is still starting up.
// A fresh Postgres container briefly runs a socket-only setup server and then
// restarts, so the first TCP connections can be reset or refused.
import pg from "pg";

const RETRYABLE = new Set(["ECONNRESET", "ECONNREFUSED", "EPIPE", "ETIMEDOUT", "57P03"]);

export async function connect(connectionString, { timeoutMs = 60_000, delayMs = 500 } = {}) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const client = new pg.Client({ connectionString });
    client.on("error", () => {});
    try {
      await client.connect();
      await client.query("SELECT 1");
      return client;
    } catch (err) {
      await client.end().catch(() => {});
      const retryable = RETRYABLE.has(err?.code) || /terminat|Connection ended/i.test(String(err?.message));
      if (!retryable || Date.now() >= deadline) throw err;
      console.error(`database not ready (${err.code ?? err.message}); retrying`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}
