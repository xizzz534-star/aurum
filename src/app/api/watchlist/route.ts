import { getCurrentUser } from "@/lib/session";
import { getDB, toggleWatch } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Войдите, чтобы управлять избранным" }, { status: 401 });

  let body: { assetId?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const db = getDB();
  const assetId = Number(body.assetId);
  if (!db.assets.some((a) => a.id === assetId)) {
    return Response.json({ error: "Актив не найден" }, { status: 404 });
  }

  const watching = toggleWatch(db, user.id, assetId);
  return Response.json({ ok: true, watching });
}
