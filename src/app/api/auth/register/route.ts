import { getDB, makeUser, save } from "@/lib/store";
import { setSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { name?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (name.length < 2) {
    return Response.json({ error: "Укажите имя и фамилию" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Некорректный e-mail" }, { status: 400 });
  }
  if (password.length < 6 || !/\d/.test(password)) {
    return Response.json(
      { error: "Пароль: минимум 6 символов и хотя бы одна цифра" },
      { status: 400 },
    );
  }

  const db = getDB();
  if (db.users.some((u) => u.email === email)) {
    return Response.json({ error: "Аккаунт с таким e-mail уже существует" }, { status: 409 });
  }

  const user = makeUser(email, name, password, "TRADER");
  db.users.push(user);
  save();

  await setSession(user.id);
  return Response.json({ ok: true, name: user.name }, { status: 201 });
}
