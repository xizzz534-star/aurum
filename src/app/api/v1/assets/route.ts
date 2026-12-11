import { assetView, getDB } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const db = getDB();
  return Response.json(
    { assets: db.assets.map((a) => assetView(db, a)), categories: db.categories },
    { headers: { "Cache-Control": "no-store" } },
  );
}
