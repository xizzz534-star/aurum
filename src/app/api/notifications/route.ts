import { getCurrentUser } from "@/lib/session";
import { emit, getDB, save } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });

  let body: { all?: boolean; id?: string };
  try {
    body = await request.json();
  } catch {
    body = { all: true };
  }

  const db = getDB();
  let changed = 0;
  for (const n of db.notifications) {
    if (n.userId !== user.id) continue;
    if (body.all || n.id === body.id) {
      if (!n.read) changed++;
      n.read = true;
    }
  }
  if (changed) {
    save();
    emit();
  }
  return Response.json({ ok: true, changed });
}
