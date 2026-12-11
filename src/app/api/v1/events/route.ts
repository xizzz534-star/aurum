import { getCurrentUser } from "@/lib/session";
import { getDB, triggerEvent, type Severity } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const db = getDB();
  return Response.json(
    { events: db.events },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Требуется авторизация" }, { status: 401 });
  if (user.role !== "ADMIN") return Response.json({ error: "Недостаточно прав" }, { status: 403 });

  let body: {
    title?: string;
    description?: string;
    severity?: Severity;
    impacts?: { assetId: number; percent: number }[];
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const event = triggerEvent(getDB(), {
    title: body.title || "",
    description: body.description || "",
    severity: body.severity === "LOW" || body.severity === "HIGH" ? body.severity : "MEDIUM",
    impacts: Array.isArray(body.impacts) ? body.impacts : [],
    createdBy: user.id,
  });

  if (!event) {
    return Response.json({ error: "Заполните заголовок и влияния" }, { status: 400 });
  }

  return Response.json({ ok: true, event }, { status: 201 });
}
