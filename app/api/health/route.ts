import { countAllInvoices } from "@/lib/invoice-repo";
import { telemetryEnabled } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

/** Public liveness probe. It reads no org data itself; the one cross-org count is the reviewed exception in lib/. */
export async function GET(): Promise<Response> {
  try {
    const invoices = await countAllInvoices();
    return Response.json({ ok: true, db: "up", invoices, telemetry: telemetryEnabled() });
  } catch (err) {
    return Response.json({ ok: false, db: "down", error: err instanceof Error ? err.message : String(err) }, { status: 503 });
  }
}
