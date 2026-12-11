import { getCurrentUser } from "@/lib/session";
import { createOrder, getDB, type OrderType } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });
  const db = getDB();
  const orders = db.orders
    .filter((o) => o.userId === user.id || user.role === "ADMIN")
    .map((o) => {
      const asset = db.assets.find((a) => a.id === o.assetId);
      return {
        ...o,
        ticker: asset?.ticker ?? null,
        total: o.status === "EXECUTED" && o.executedPrice ? o.qty * o.executedPrice : o.qty * o.limit,
        commission: (o.executedPrice ?? o.limit) * o.qty * 0.001,
      };
    });
  return Response.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Войдите, чтобы выставить ордер" }, { status: 401 });

  let body: { assetId?: number; type?: OrderType; qty?: number; limit?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  if (body.type !== "BUY" && body.type !== "SELL") {
    return Response.json({ error: "Тип ордера должен быть BUY или SELL" }, { status: 400 });
  }

  const db = getDB();
  const result = createOrder(db, user.id, {
    assetId: Number(body.assetId),
    type: body.type,
    qty: Number(body.qty),
    limit: Number(body.limit),
  });

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return Response.json(
    {
      ok: true,
      executed: result.order.status === "EXECUTED",
      order: result.order,
    },
    { status: 201 },
  );
}
