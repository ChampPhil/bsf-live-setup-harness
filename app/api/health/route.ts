import { pingDb } from "@/lib/health";
import { telemetryEnabled } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    await pingDb();
    return Response.json({ ok: true, db: "up", telemetry: telemetryEnabled() });
  } catch (err) {
    return Response.json({ ok: false, db: "down", error: (err as Error).message }, { status: 503 });
  }
}
