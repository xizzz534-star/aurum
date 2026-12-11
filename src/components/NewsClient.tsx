"use client";

import Link from "next/link";
import { useState } from "react";
import { useMarket } from "./MarketProvider";
import { compact, num, pct, severityLabel, timeAgo } from "@/lib/format";
import { Radio, TrendDown, TrendUp } from "./icons";

const FILTERS = [
  { key: "all", label: "Все события" },
  { key: "HIGH", label: "Критичные" },
  { key: "MEDIUM", label: "Важные" },
  { key: "LOW", label: "Заметки" },
];

export function NewsClient() {
  const { snap } = useMarket();
  const [filter, setFilter] = useState("all");
  const events = snap.events.filter((e) => (filter === "all" ? true : e.severity === filter));

  const movers = [...snap.assets].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 5);

  return (
    <div className="shell">
      <div className="page-hero">
        <span className="eyebrow">MARKET INTELLIGENCE</span>
        <h1>Рыночная <em>хроника</em></h1>
        <p>
          Каждое событие меняет цены в ту же секунду. Следите за повесткой,
          оценивайте влияния и принимайте решения раньше остальных.
        </p>
      </div>

      <div className="news-grid" style={{ paddingBottom: 80 }}>
        <div>
          <div className="filters" style={{ marginBottom: 16 }}>
            {FILTERS.map((f) => (
              <button key={f.key} className={`filter ${filter === f.key ? "active" : ""}`} onClick={() => setFilter(f.key)}>
                {f.label}
              </button>
            ))}
            <span className="hint mono" style={{ marginLeft: "auto", fontSize: 10, color: "var(--faint)" }}>
              <span className="live-dot" style={{ display: "inline-block", marginRight: 6 }} />
              {snap.events.length} событий
            </span>
          </div>

          {events.map((e) => (
            <article key={e.id} className={`event-card ${e.severity.toLowerCase()}`}>
              <div className="event-card-top">
                <span className={`sev ${e.severity.toLowerCase()}`}>{severityLabel(e.severity)}</span>
                <span className="faint" style={{ fontSize: 11.5 }}>{timeAgo(e.createdAt)}</span>
              </div>
              <h3>{e.title}</h3>
              <p>{e.description}</p>
              <div className="impacts">
                {e.impacts.map((im) => {
                  const a = snap.assets.find((x) => x.id === im.assetId);
                  return (
                    <Link key={im.assetId} href={`/asset/${a?.ticker ?? ""}`} className={`impact ${im.percent >= 0 ? "up" : "down"}`}>
                      {a?.ticker} {im.percent >= 0 ? "+" : ""}{im.percent}%
                    </Link>
                  );
                })}
              </div>
            </article>
          ))}

          {events.length === 0 && (
            <div className="empty panel">
              <b>Тишина на рынке</b>
              Событий этой категории пока нет.
            </div>
          )}
        </div>

        <aside className="news-side">
          <div className="panel">
            <div className="panel-head">
              <h3>Движение рынка</h3>
              <Radio size={15} />
            </div>
            <div style={{ padding: "8px 0" }}>
              {movers.map((a) => (
                <Link
                  key={a.id}
                  href={`/asset/${a.ticker}`}
                  className="legend-row"
                  style={{ padding: "11px 20px", borderBottom: "1px solid var(--line-soft)" }}
                >
                  <span className="l-name" style={{ color: "var(--text)", fontFamily: "var(--mono)", fontSize: 11, width: 52 }}>{a.ticker}</span>
                  <span className="l-val" style={{ color: "var(--text)", fontSize: 12 }}>{num(a.price)} ₽</span>
                  <span className={a.changePct >= 0 ? "up" : "down"} style={{ fontSize: 11, minWidth: 58, textAlign: "right" }}>
                    {a.changePct >= 0 ? <TrendUp size={11} /> : <TrendDown size={11} />} {pct(a.changePct)}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <div className="panel-head">
              <h3>Пульс биржи</h3>
              <span className="hint">сейчас</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "var(--line-soft)" }}>
              {[
                { k: "Онлайн", v: snap.online > 0 ? snap.online : 1 },
                { k: "Оборот", v: compact(snap.stats.volume) },
                { k: "В плюсе", v: snap.stats.gainers },
                { k: "В минусе", v: snap.stats.losers },
              ].map((s) => (
                <div key={s.k} className="stat-cell">
                  <div className="k">{s.k}</div>
                  <div className="v">{s.v}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: "14px 20px", fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>
              Цены симулируются фоновым движком каждые 2.2 секунды. Историю и портфель
              можно восстановить при первом запуске.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
