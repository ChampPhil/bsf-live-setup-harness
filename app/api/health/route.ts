import { query } from "@/lib/db";
import { telemetryEnabled } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

/** Public liveness check. It only pings the database and never reads org data, so it needs no org_id exception. */
export async function GET(): Promise<Response> {
  try {
    await query("SELECT 1");
    return Response.json({ ok: true, db: "up", telemetry: telemetryEnabled() });
  } catch (err) {
    return Response.json({ ok: false, db: "down", error: err instanceof Error ? err.message : String(err) }, { status: 503 });
  }
}
