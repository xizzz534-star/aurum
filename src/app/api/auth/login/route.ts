import { getDB, verifyPassword } from "@/lib/store";
import { setSession } from "@/lib/session";

export const runtime = "nodejs";

type Attempt = { count: number; until: number };
const attempts = new Map<string, Attempt>();

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  if (!email || !password) {
    return Response.json({ error: "Введите e-mail и пароль" }, { status: 400 });
  }

  const attempt = attempts.get(email);
  if (attempt && attempt.until > Date.now()) {
    const mins = Math.ceil((attempt.until - Date.now()) / 60000);
    return Response.json(
      { error: `Слишком много попыток. Повторите через ${mins} мин.` },
      { status: 429 },
    );
  }

  const db = getDB();
  const user = db.users.find((u) => u.email === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    const count = (attempt?.count ?? 0) + 1;
    attempts.set(email, {
      count,
      until: count >= 5 ? Date.now() + 15 * 60 * 1000 : 0,
    });
    if (count >= 5) attempts.set(email, { count: 0, until: Date.now() + 15 * 60 * 1000 });
    return Response.json({ error: "Неверный e-mail или пароль" }, { status: 401 });
  }

  attempts.delete(email);
  await setSession(user.id);
  return Response.json({ ok: true, name: user.name, role: user.role });
}
