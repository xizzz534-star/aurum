"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMarket } from "./MarketProvider";
import { Sparkline } from "./charts";
import { compact, num, pct } from "@/lib/format";
import { Search, Star, TrendDown, TrendUp } from "./icons";

function badgeClass(slug: string) {
  return slug === "crypto" ? "crypto" : slug === "commodities" ? "commodities" : "";
}

export function MarketCards({ limit = 4 }: { limit?: number }) {
  const { snap } = useMarket();
  const assets = [...snap.assets].sort((a, b) => b.volume - a.volume).slice(0, limit);

  return (
    <div className="market-grid">
      {assets.map((a) => (
        <Link href={`/asset/${a.ticker}`} className="asset-card" key={a.id}>
          <div className="asset-card-top">
            <div className="asset-ident">
              <span className={`asset-badge ${badgeClass(a.categorySlug)}`}>{a.ticker.slice(0, 2)}</span>
              <div>
                <div className="asset-ticker">{a.ticker}</div>
                <div className="asset-name">{a.name}</div>
              </div>
            </div>
            <span className={`change ${a.changePct >= 0 ? "up" : "down"}`}>
              {a.changePct >= 0 ? <TrendUp size={12} /> : <TrendDown size={12} />}
              {pct(a.changePct)}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8 }}>
            <div>
              <div className="asset-price" key={snap.tick} style={{ animation: "none" }}>
                {num(a.price)}<span className="cur">₽</span>
              </div>
              <div className="asset-meta">
                <span className="faint mono" style={{ fontSize: 10 }}>
                  VOL {compact(a.volume)}
                </span>
              </div>
            </div>
            <Sparkline data={a.history} positive={a.changePct >= 0} />
          </div>
        </Link>
      ))}
    </div>
  );
}

export function MarketTable() {
  const { snap, refresh, notify } = useMarket();
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");

  const assets = useMemo(() => {
    return [...snap.assets]
      .filter((a) => (cat === "all" ? true : a.categorySlug === cat))
      .filter((a) =>
        q.trim()
          ? (a.ticker + " " + a.name).toLowerCase().includes(q.trim().toLowerCase())
          : true,
      )
      .sort((a, b) => b.volume - a.volume);
  }, [snap.assets, cat, q]);

  async function toggleWatch(assetId: number, ticker: string) {
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ assetId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { watching: boolean };
      notify("ok", data.watching ? `${ticker} добавлен в избранное` : `${ticker} убран из избранного`);
      refresh();
    } else if (res.status === 401) {
      notify("err", "Войдите, чтобы управлять избранным");
    }
  }

  return (
    <>
      <div className="filters">
        <button className={`filter ${cat === "all" ? "active" : ""}`} onClick={() => setCat("all")}>
          Все активы
        </button>
        {snap.categories.map((c) => (
          <button key={c.id} className={`filter ${cat === c.slug ? "active" : ""}`} onClick={() => setCat(c.slug)}>
            {c.name}
          </button>
        ))}
        <div className="search">
          <Search size={15} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Поиск по тикеру"
            aria-label="Поиск актива"
          />
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Все инструменты</h3>
          <span className="hint">{assets.length} активов · цены обновляются в реальном времени</span>
        </div>
        <div className="table-wrap market-table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Инструмент</th>
                <th className="num">Цена</th>
                <th className="num">За сессию</th>
                <th className="num">Объём</th>
                <th className="num">Тренд</th>
                <th style={{ width: 108 }} />
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => {
                const watching = snap.user?.watchlist.includes(a.id);
                return (
                  <tr key={a.id}>
                    <td>
                      <Link href={`/asset/${a.ticker}`} className="row-asset">
                        <span className={`mini-badge ${badgeClass(a.categorySlug)}`}>{a.ticker.slice(0, 2)}</span>
                        <span>
                          <span style={{ display: "block", fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "0.06em" }}>
                            {a.ticker}
                          </span>
                          <span style={{ display: "block", fontSize: 11, color: "var(--faint)" }}>{a.name}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="num">
                      <span key={snap.tick} className={a.tickChangePct > 0 ? "flash-up" : a.tickChangePct < 0 ? "flash-down" : ""} style={{ padding: "2px 4px", borderRadius: 4 }}>
                        {num(a.price)}
                      </span>
                      <span className="faint" style={{ marginLeft: 3, fontSize: 10 }}>₽</span>
                    </td>
                    <td className="num">
                      <span className={a.changePct >= 0 ? "up" : "down"}>{pct(a.changePct)}</span>
                    </td>
                    <td className="num faint">{compact(a.volume)}</td>
                    <td className="num">
                      <span style={{ display: "inline-block" }}>
                        <Sparkline data={a.history} positive={a.changePct >= 0} width={78} height={26} />
                      </span>
                    </td>
                    <td className="num">
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <button
                          className="icon-btn"
                          style={{ width: 30, height: 30, color: watching ? "var(--gold)" : "var(--faint)" }}
                          onClick={() => toggleWatch(a.id, a.ticker)}
                          aria-label="В избранное"
                        >
                          <Star size={14} filled={watching} />
                        </button>
                        <Link href={`/asset/${a.ticker}`} className="btn btn-ghost btn-sm">
                          Торговать
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {assets.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty"><b>Ничего не найдено</b>Попробуйте другой тикер или категорию.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="market-rows">
          {assets.map((a) => (
            <Link href={`/asset/${a.ticker}`} className="market-row" key={a.id}>
              <span className={`mini-badge ${badgeClass(a.categorySlug)}`}>{a.ticker.slice(0, 2)}</span>
              <span className="mr-id">
                <span className="mr-t">{a.ticker}</span>
                <span className="mr-n">{a.name}</span>
              </span>
              <span className="mr-spark">
                <Sparkline data={a.history} positive={a.changePct >= 0} width={52} height={22} />
              </span>
              <span className="mr-p">
                <b>{num(a.price)} ₽</b>
                <span className={a.changePct >= 0 ? "up" : "down"}>{pct(a.changePct)}</span>
              </span>
            </Link>
          ))}
          {assets.length === 0 && (
            <div className="empty"><b>Ничего не найдено</b>Попробуйте другой тикер или категорию.</div>
          )}
        </div>
      </div>
    </>
  );
}
