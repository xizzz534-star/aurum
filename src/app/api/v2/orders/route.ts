import { getCurrentUser } from "@/lib/session";
import { getDB } from "@/lib/store";

export { POST } from "../../orders/route";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * API v2 adds Commission and TotalAmount to the order contract.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });

  const db = getDB();
  const orders = db.orders
    .filter((o) => o.userId === user.id || user.role === "ADMIN")
    .map((o) => {
      const asset = db.assets.find((a) => a.id === o.assetId);
      const price = o.executedPrice ?? o.limit;
      const gross = o.qty * price;
      const commission = Math.round(gross * 0.001 * 100) / 100;
      return {
        id: o.id,
        assetTicker: asset?.ticker ?? null,
        type: o.type,
        quantity: o.qty,
        price: o.limit,
        status: o.status,
        createdAt: o.createdAt,
        executedAt: o.executedAt ?? null,
        executedPrice: o.executedPrice ?? null,
        commission,
        totalAmount: Math.round((gross + commission) * 100) / 100,
        apiVersion: "v2",
      };
    });

  return Response.json({ orders, version: "v2" }, { headers: { "Cache-Control": "no-store" } });
}
