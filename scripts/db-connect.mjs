// Opens a pg client, waiting for Postgres to accept connections.
// A fresh postgres container briefly runs a temporary server during first-time
// init and then restarts, so early TCP connections can be reset, refused or
// dropped. Retry those for up to a minute; any other error fails at once.
import pg from "pg";

const TRANSIENT_CODES = new Set(["ECONNRESET", "ECONNREFUSED", "EPIPE", "57P01", "57P03"]);
const WAIT_MS = 60_000;

function isTransient(err) {
  if (!err || typeof err !== "object") return false;
  if ("code" in err && TRANSIENT_CODES.has(err.code)) return true;
  return "message" in err && /Connection terminated/.test(String(err.message));
}

export async function connect(connectionString) {
  const deadline = Date.now() + WAIT_MS;
  for (;;) {
    const client = new pg.Client({ connectionString });
    let lateError;
    const onError = (err) => { lateError = err; };
    client.on("error", onError);
    try {
      await client.connect();
      await client.query("SELECT 1");
      if (lateError) throw lateError;
      client.off("error", onError);
      return client;
    } catch (err) {
      await client.end().catch(() => {});
      if (!isTransient(err) || Date.now() >= deadline) throw err;
      console.error(`database not ready (${err.code ?? err.message}), retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}
