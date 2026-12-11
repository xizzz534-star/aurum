import { getCurrentUser } from "@/lib/session";
import { getSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  return Response.json(getSnapshot(user?.id ?? null), {
    headers: { "Cache-Control": "no-store" },
  });
}
