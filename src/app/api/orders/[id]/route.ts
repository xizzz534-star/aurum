import { getCurrentUser } from "@/lib/session";
import { cancelOrder, getDB, updateOrder } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });
  const { id } = await params;
  const db = getDB();
  const result = cancelOrder(db, user.id, id, user.role === "ADMIN");
  if (!result.ok) return Response.json({ error: result.error }, { status: result.code });
  return Response.json({ ok: true });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });
  const { id } = await params;

  let body: { qty?: number; limit?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const db = getDB();
  const result = updateOrder(
    db,
    user.id,
    id,
    { qty: Number(body.qty), limit: Number(body.limit) },
    user.role === "ADMIN",
  );
  if (!result.ok) return Response.json({ error: result.error }, { status: result.code });
  return Response.json({ ok: true });
}
