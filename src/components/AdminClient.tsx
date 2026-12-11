"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMarket } from "./MarketProvider";
import { compact, dateShort, money, num } from "@/lib/format";
import { Bolt, Plus, Settings, Trash, Users } from "./icons";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  balance: number;
  positions: number;
  createdAt: number;
};

type Impact = { assetId: number; percent: number };

const PRESETS = [
  {
    title: "Кибератака на биржевую инфраструктуру",
    description: "Несколько торговых узлов ушли в офлайн. Волатильность резко выросла.",
    severity: "HIGH" as const,
    impacts: [{ assetId: 5, percent: -12 }, { assetId: 1, percent: -8 }, { assetId: 8, percent: 6 }],
  },
  {
    title: "Прорыв в квантовых вычислениях",
    description: "Лаборатория TechCorp показала работающий прототип. Сектор технологий уходит в отрыв.",
    severity: "MEDIUM" as const,
    impacts: [{ assetId: 2, percent: 14 }, { assetId: 1, percent: 7 }],
  },
  {
    title: "Рекордный урожай и падение спроса",
    description: "Сырьевые рынки корректируются после публикации запасов.",
    severity: "LOW" as const,
    impacts: [{ assetId: 7, percent: -6 }, { assetId: 8, percent: -3 }],
  },
  {
    title: "Регулятор одобрил новый класс криптоактивов",
    description: "Институциональные деньги получили зелёный свет. Криптосектор растёт.",
    severity: "HIGH" as const,
    impacts: [{ assetId: 5, percent: 16 }, { assetId: 6, percent: 12 }],
  },
];

export function AdminClient({ users, stats }: { users: AdminUser[]; stats: { orders: number; events: number; volume: number } }) {
  const { snap, refresh, notify } = useMarket();
  const router = useRouter();
  const admin = snap.user;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [impacts, setImpacts] = useState<Impact[]>([{ assetId: 1, percent: -10 }]);
  const [busy, setBusy] = useState(false);

  async function fire(payload: {
    title: string;
    description: string;
    severity: "LOW" | "MEDIUM" | "HIGH";
    impacts: Impact[];
  }) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) notify("err", data.error || "Не удалось запустить событие");
      else {
        notify("ok", `Событие запущено: ${payload.title}`);
        setTitle("");
        setDescription("");
        setImpacts([{ assetId: 1, percent: -10 }]);
        refresh();
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (!confirm("Сбросить симуляцию к начальному состоянию? Все ордера и позиции будут пересозданы.")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      if (!res.ok) notify("err", "Сброс не удался");
      else {
        notify("ok", "Симуляция сброшена к начальному состоянию");
        window.location.reload();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell" style={{ paddingBottom: 80 }}>
      <div className="page-hero" style={{ display: "flex", justifyContent: "space-between", gap: 20, alignItems: "flex-end", flexWrap: "wrap" }}>
        <div>
          <span className="eyebrow">CONTROL ROOM</span>
          <h1>Центр <em>управления</em></h1>
          <p>Запускайте рыночные события, управляйте симуляцией и наблюдайте за реакцией трейдеров в реальном времени.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={reset} disabled={busy}>
            <Settings size={14} /> Сбросить
          </button>
          <Link href="/market" className="btn btn-primary btn-sm">Открыть рынок</Link>
        </div>
      </div>

      <div className="summary-grid" style={{ marginTop: 6 }}>
        <div className="stat-card primary">
          <div className="k">Трейдеров в системе</div>
          <div className="v">{users.filter((u) => u.role === "TRADER").length}</div>
          <div className="s">Администратор: {admin?.name}</div>
        </div>
        <div className="stat-card">
          <div className="k">Ордеров</div>
          <div className="v">{stats.orders}</div>
          <div className="s">включая исполненные</div>
        </div>
        <div className="stat-card">
          <div className="k">Событий</div>
          <div className="v">{stats.events}</div>
          <div className="s">в новостной ленте</div>
        </div>
        <div className="stat-card">
          <div className="k">Оборот</div>
          <div className="v">{compact(stats.volume)}</div>
          <div className="s">суммарный объём</div>
        </div>
      </div>

      <div className="admin-grid">
        <div className="panel composer">
          <div className="panel-head" style={{ padding: 0, border: 0, marginBottom: 18 }}>
            <h3>Новое рыночное событие</h3>
            <span className="hint">Мгновенный эффект</span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fire({ title, description, severity, impacts });
            }}
          >
            <div className="field">
              <label>Заголовок</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: сбой в энергосети" required maxLength={150} />
            </div>
            <div className="field">
              <label>Описание</label>
              <textarea
                className="input"
                style={{ height: 82, paddingTop: 11, resize: "vertical" }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Что произошло и почему это важно рынку"
                maxLength={1000}
              />
            </div>
            <div className="field">
              <label>Критичность</label>
              <div className="filters" style={{ marginBottom: 0 }}>
                {(["LOW", "MEDIUM", "HIGH"] as const).map((s) => (
                  <button type="button" key={s} className={`filter ${severity === s ? "active" : ""}`} onClick={() => setSeverity(s)}>
                    {s === "LOW" ? "Заметка" : s === "MEDIUM" ? "Важно" : "Критично"}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Влияние на активы <span className="hint">% изменения цены</span></label>
              <div className="impact-editor">
                {impacts.map((im, idx) => (
                  <div className="impact-row" key={idx}>
                    <select
                      className="input"
                      value={im.assetId}
                      onChange={(e) => {
                        const next = [...impacts];
                        next[idx] = { ...next[idx], assetId: Number(e.target.value) };
                        setImpacts(next);
                      }}
                    >
                      {snap.assets.map((a) => (
                        <option key={a.id} value={a.id}>{a.ticker} · {a.name}</option>
                      ))}
                    </select>
                    <input
                      className="input"
                      type="number"
                      step="0.1"
                      value={im.percent}
                      onChange={(e) => {
                        const next = [...impacts];
                        next[idx] = { ...next[idx], percent: Number(e.target.value) };
                        setImpacts(next);
                      }}
                    />
                    <button
                      type="button"
                      className="impact-remove"
                      onClick={() => setImpacts(impacts.filter((_, i) => i !== idx))}
                      aria-label="Удалить"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setImpacts([...impacts, { assetId: snap.assets[0]?.id ?? 1, percent: 5 }])}
              >
                <Plus size={14} /> Добавить актив
              </button>
            </div>

            <button className="btn btn-primary" type="submit" disabled={busy || !title.trim()} style={{ width: "100%", marginTop: 8 }}>
              <Bolt size={15} /> {busy ? "Публикуем..." : "Запустить событие"}
            </button>
          </form>
        </div>

        <div>
          <div className="panel" style={{ marginBottom: 18 }}>
            <div className="panel-head">
              <h3>Быстрые сценарии</h3>
              <span className="hint">Один клик</span>
            </div>
            <div style={{ padding: 18 }}>
              <div className="presets">
                {PRESETS.map((p) => (
                  <button
                    key={p.title}
                    className="preset"
                    disabled={busy}
                    onClick={() => fire(p)}
                  >
                    <b>{p.title}</b>
                    <span>
                      {p.impacts.map((i) => `${snap.assets.find((a) => a.id === i.assetId)?.ticker} ${i.percent > 0 ? "+" : ""}${i.percent}%`).join(" · ")}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>Последние события</h3>
              <span className="hint">лента</span>
            </div>
            <div style={{ padding: "6px 0" }}>
              {snap.events.slice(0, 6).map((e) => (
                <div key={e.id} style={{ padding: "11px 20px", borderBottom: "1px solid var(--line-soft)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <span style={{ fontSize: 12.5 }}>{e.title}</span>
                    <span className={`sev ${e.severity.toLowerCase()}`}>{e.severity}</span>
                  </div>
                  <div className="faint" style={{ fontSize: 10.5, marginTop: 4, fontFamily: "var(--mono)" }}>
                    {e.impacts.map((i) => `${snap.assets.find((a) => a.id === i.assetId)?.ticker ?? "?"} ${i.percent > 0 ? "+" : ""}${i.percent}%`).join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-head">
          <h3>Пользователи</h3>
          <span className="hint"><Users size={12} style={{ display: "inline", marginRight: 4 }} /> {users.length} аккаунтов</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Пользователь</th>
                <th>Роль</th>
                <th className="num">Баланс</th>
                <th className="num">Позиции</th>
                <th>Регистрация</th>
                <th className="num">Действие</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <span className="avatar">{u.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</span>
                      <span>
                        <span style={{ display: "block", fontSize: 12.5 }}>{u.name}</span>
                        <span style={{ display: "block", fontSize: 10.5, color: "var(--faint)" }}>{u.email}</span>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`status ${u.role === "ADMIN" ? "pending" : "executed"}`}>
                      {u.role === "ADMIN" ? "Admin" : "Trader"}
                    </span>
                  </td>
                  <td className="num">{money(u.balance)}</td>
                  <td className="num">{u.positions}</td>
                  <td className="faint" style={{ fontSize: 11.5 }}>{dateShort(u.createdAt)}</td>
                  <td className="num">
                    <Link href="/market" className="btn btn-ghost btn-sm">Рынок</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
