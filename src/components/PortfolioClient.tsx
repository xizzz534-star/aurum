"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMarket } from "./MarketProvider";
import { money, num, pct, timeAgo } from "@/lib/format";
import { ArrowUpRight, Star, TrendDown, TrendUp } from "./icons";

const COLORS = ["#efc27d", "#7fd8ff", "#5ee0a0", "#c4a5ff", "#ff9f7a", "#9aa3b2"];
const CASH_COLOR = "rgba(255,255,255,0.14)";

export function PortfolioClient() {
  const { snap, refresh, notify } = useMarket();
  const user = snap.user;
  const [tab, setTab] = useState<"active" | "all">("active");
  const [busy, setBusy] = useState<string | null>(null);

  const donut = useMemo(() => {
    if (!user) return [];
    const items = user.holdings.map((h, i) => ({
      label: h.ticker,
      value: h.value,
      color: COLORS[i % COLORS.length],
    }));
    items.push({ label: "Кэш", value: user.balance, color: CASH_COLOR });
    const total = items.reduce((s, i) => s + i.value, 0) || 1;
    let offset = 0;
    const circ = 2 * Math.PI * 62;
    return items.map((i) => {
      const frac = i.value / total;
      const seg = { ...i, frac, dash: frac * circ, offset };
      offset += frac * circ;
      return seg;
    });
  }, [user]);

  if (!user) {
    return (
      <div className="shell" style={{ paddingTop: 170, paddingBottom: 120 }}>
        <div className="empty panel">
          <b>Портфель доступен после входа</b>
          Войдите, чтобы видеть позиции, ордера и уведомления.
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }}>
            <Link href="/login" className="btn btn-ghost btn-sm">Войти</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Открыть счёт</Link>
          </div>
        </div>
      </div>
    );
  }

  const orders = tab === "active" ? user.orders.filter((o) => o.status === "PENDING") : user.orders;

  async function cancel(id: string, ticker: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) notify("err", data.error || "Не удалось отменить ордер");
      else {
        notify("ok", `Ордер ${ticker} отменён`);
        refresh();
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="shell">
      <div className="summary-grid">
        <div className="stat-card primary">
          <div className="k">
            <span>Стоимость портфеля</span>
            <span className="live-dot" />
          </div>
          <div className="v">{money(user.equity)}</div>
          <div className="s">
            {user.pnl >= 0 ? <span className="up">▲ {money(user.pnl)}</span> : <span className="down">▼ {money(user.pnl)}</span>}
            <span className="faint"> · {pct(user.pnlPct)} с начала</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="k">Свободные средства</div>
          <div className="v">{money(user.balance)}</div>
          <div className="s">{pct((user.balance / user.equity) * 100, false)} портфеля в кэше</div>
        </div>
        <div className="stat-card">
          <div className="k">В позициях</div>
          <div className="v">{money(user.invested)}</div>
          <div className="s">{user.holdings.length} {user.holdings.length === 1 ? "инструмент" : "инструментов"}</div>
        </div>
        <div className="stat-card">
          <div className="k">Активных ордеров</div>
          <div className="v">{user.orders.filter((o) => o.status === "PENDING").length}</div>
          <div className="s">Комиссия биржи 0.1%</div>
        </div>
      </div>

      <div className="portfolio-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>Позиции</h3>
            <span className="hint">Средняя цена · P&L</span>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Инструмент</th>
                  <th className="num">Кол-во</th>
                  <th className="num">Средняя</th>
                  <th className="num">Цена</th>
                  <th className="num">Стоимость</th>
                  <th className="num">P&L</th>
                </tr>
              </thead>
              <tbody>
                {user.holdings.map((h) => {
                  const asset = snap.assets.find((a) => a.id === h.assetId);
                  return (
                    <tr key={h.assetId}>
                      <td>
                        <Link href={`/asset/${h.ticker}`} className="row-asset">
                          <span className={`mini-badge ${asset?.categorySlug === "crypto" ? "crypto" : asset?.categorySlug === "commodities" ? "commodities" : ""}`}>
                            {h.ticker.slice(0, 2)}
                          </span>
                          <span>
                            <span style={{ display: "block", fontFamily: "var(--mono)", fontSize: 12 }}>{h.ticker}</span>
                            <span style={{ display: "block", fontSize: 11, color: "var(--faint)" }}>{h.name}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="num">{h.qty}</td>
                      <td className="num faint">{num(h.avgPrice)}</td>
                      <td className="num">{num(h.price)}</td>
                      <td className="num">{money(h.value)}</td>
                      <td className="num">
                        <span className={h.pnl >= 0 ? "up" : "down"}>
                          {h.pnl >= 0 ? "+" : ""}{money(h.pnl)}
                        </span>
                        <span className={h.pnlPct >= 0 ? "up" : "down"} style={{ display: "block", fontSize: 10.5, opacity: 0.8 }}>
                          {pct(h.pnlPct)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {user.holdings.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty">
                        <b>Портфель пока пуст</b>
                        Найдите точку входа на рынке и выставьте первый ордер.
                        <div style={{ marginTop: 14 }}>
                          <Link href="/market" className="btn btn-primary btn-sm">Открыть рынок</Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="panel">
            <div className="panel-head">
              <h3>Структура</h3>
              <span className="hint">Аллокация</span>
            </div>
            <div className="donut-wrap">
              <svg className="donut" viewBox="0 0 160 160" role="img" aria-label="Аллокация портфеля">
                <circle cx="80" cy="80" r="62" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                {donut.map((d, i) => (
                  <circle
                    key={i}
                    cx="80"
                    cy="80"
                    r="62"
                    fill="none"
                    stroke={d.color}
                    strokeWidth="12"
                    strokeDasharray={`${Math.max(0, d.dash - 2)} ${2 * Math.PI * 62}`}
                    strokeDashoffset={-d.offset}
                    transform="rotate(-90 80 80)"
                    strokeLinecap="round"
                  />
                ))}
                <text x="80" y="76" textAnchor="middle" fill="var(--faint)" fontSize="8" fontFamily="var(--mono)" letterSpacing="1.5">
                  EQUITY
                </text>
                <text x="80" y="92" textAnchor="middle" fill="var(--text)" fontSize="15" fontFamily="var(--sans)">
                  {new Intl.NumberFormat("ru-RU", { notation: "compact", maximumFractionDigits: 1 }).format(user.equity)} ₽
                </text>
              </svg>
              <div className="legend">
                {donut.slice(0, 6).map((d) => (
                  <div className="legend-row" key={d.label}>
                    <span className="legend-dot" style={{ background: d.color }} />
                    <span className="l-name">{d.label}</span>
                    <span className="l-val">{Math.round(d.frac * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 18 }}>
            <div className="panel-head">
              <h3>Избранное</h3>
              <Link href="/market" className="hint" style={{ color: "var(--gold)" }}>Рынок</Link>
            </div>
            <div style={{ padding: "8px 0" }}>
              {user.watchlist.length === 0 && <div className="empty">Добавьте активы звездой на рынке.</div>}
              {user.watchlist.map((id) => {
                const a = snap.assets.find((x) => x.id === id);
                if (!a) return null;
                return (
                  <Link
                    key={id}
                    href={`/asset/${a.ticker}`}
                    className="legend-row"
                    style={{ padding: "10px 20px", borderBottom: "1px solid var(--line-soft)" }}
                  >
                    <Star size={13} filled style={{ color: "var(--gold)", flexShrink: 0 }} />
                    <span className="l-name" style={{ color: "var(--text)", fontFamily: "var(--mono)", fontSize: 11 }}>{a.ticker}</span>
                    <span className="l-val">{num(a.price)} ₽</span>
                    <span className={a.changePct >= 0 ? "up" : "down"} style={{ fontSize: 10.5, minWidth: 52, textAlign: "right" }}>
                      {a.changePct >= 0 ? <TrendUp size={11} /> : <TrendDown size={11} />} {pct(a.changePct)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-head">
          <h3>Ордера</h3>
          <div style={{ display: "flex", gap: 6 }}>
            <button className={`filter ${tab === "active" ? "active" : ""}`} style={{ height: 30, fontSize: 11.5 }} onClick={() => setTab("active")}>Активные</button>
            <button className={`filter ${tab === "all" ? "active" : ""}`} style={{ height: 30, fontSize: 11.5 }} onClick={() => setTab("all")}>Все</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Инструмент</th>
                <th>Тип</th>
                <th className="num">Кол-во</th>
                <th className="num">Лимит</th>
                <th className="num">Исполнение</th>
                <th>Статус</th>
                <th>Создан</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/asset/${o.ticker}`} style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{o.ticker}</Link>
                  </td>
                  <td>
                    <span className={`status ${o.type === "BUY" ? "buy" : "sell"}`} style={{ border: 0, paddingLeft: 0, background: "none" }}>
                      {o.type === "BUY" ? "Покупка" : "Продажа"}
                    </span>
                  </td>
                  <td className="num">{o.qty}</td>
                  <td className="num">{num(o.limit)}</td>
                  <td className="num faint">{o.executedPrice ? num(o.executedPrice) : "—"}</td>
                  <td>
                    <span className={`status ${o.status.toLowerCase()}`}>
                      {o.status === "PENDING" ? "В работе" : o.status === "EXECUTED" ? "Исполнен" : "Отменён"}
                    </span>
                  </td>
                  <td className="faint" style={{ fontSize: 11.5 }}>{timeAgo(o.createdAt)}</td>
                  <td className="num">
                    {o.status === "PENDING" && (
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={busy === o.id}
                        onClick={() => cancel(o.id, o.ticker)}
                      >
                        Отменить
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="empty"><b>Нет ордеров</b>Выставьте лимитный ордер на странице актива.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 18, marginBottom: 80 }}>
        <div className="panel-head">
          <h3>Уведомления</h3>
          <span className="hint">{user.unread} непрочитанных</span>
        </div>
        <div style={{ padding: "8px 0" }}>
          {user.notifications.length === 0 && <div className="empty">Уведомлений пока нет.</div>}
          {user.notifications.map((n) => (
            <div key={n.id} className="notif-item" style={{ padding: "12px 20px", borderBottom: "1px solid var(--line-soft)" }}>
              <span className={`notif-dot ${n.kind.toLowerCase()}`} />
              <div>
                <div className="notif-text" style={{ opacity: n.read ? 0.65 : 1 }}>{n.text}</div>
                <div className="notif-time">{timeAgo(n.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 40 }} />
      <Link href="/market" className="link-arrow" style={{ marginBottom: 80 }}>
        Перейти к рынку <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}
