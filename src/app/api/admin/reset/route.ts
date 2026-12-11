import { getCurrentUser, setSession } from "@/lib/session";
import { resetDB } from "@/lib/store";

export const runtime = "nodejs";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });
  if (user.role !== "ADMIN") return Response.json({ error: "Недостаточно прав" }, { status: 403 });
  const db = resetDB();
  const admin = db.users.find((u) => u.role === "ADMIN");
  if (admin) await setSession(admin.id);
  return Response.json({ ok: true });
}
