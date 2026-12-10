import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Returns the fixed build marker as JSON for a signed-in user; 401 otherwise. */
export async function GET(): Promise<Response> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.orgId) return new Response("sign in first", { status: 401 });
  return Response.json({ build: "1" });
}
