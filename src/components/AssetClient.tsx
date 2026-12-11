"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useMarket } from "./MarketProvider";
import { PriceChart } from "./charts";
import { COMMISSION } from "@/lib/constants";
import { compact, money, num, pct, severityLabel, timeAgo } from "@/lib/format";
import { ArrowUpRight, LogoMark, Star, TrendDown, TrendUp } from "./icons";

const RANGES: { key: string; label: string; points: number }[] = [
  { key: "1h", label: "1Ч", points: 28 },
  { key: "1d", label: "1Д", points: 80 },
  { key: "1w", label: "1Н", points: 150 },
  { key: "all", label: "ВСЁ", points: 240 },
];

function badgeClass(slug: string) {
  return slug === "crypto" ? "crypto" : slug === "commodities" ? "commodities" : "";
}

export function AssetClient({ ticker }: { ticker: string }) {
  const { snap, live, refresh, notify } = useMarket();
  const asset = snap.assets.find((a) => a.ticker.toUpperCase() === ticker.toUpperCase());
  const user = snap.user;
  const holding = user?.holdings.find((h) => h.assetId === asset?.id);
  const watching = asset ? user?.watchlist.includes(asset.id) : false;

  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [qty, setQty] = useState("1");
  const [limit, setLimit] = useState("");
  const [busy, setBusy] = useState(false);
  const [range, setRange] = useState("1d");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (asset && !touched) setLimit(asset.price.toFixed(2));
  }, [asset, touched]);

  const assetEvents = useMemo(
    () =>
      snap.events.filter((e) => e.impacts.some((i) => i.assetId === asset?.id)).slice(0, 4),
    [snap.events, asset?.id],
  );

  const points = RANGES.find((r) => r.key === range)?.points ?? 80;
  const series = asset ? asset.history.slice(-points) : [];
  const session = asset ? asset.history.slice(-80) : [];
  const sessionHigh = session.length ? Math.max(...session) : 0;
  const sessionLow = session.length ? Math.min(...session) : 0;

  const qtyNum = Math.max(0, Math.floor(Number(qty) || 0));
  const limitNum = Math.max(0, Number(limit) || 0);
  const gross = qtyNum * limitNum;
  const fee = gross * COMMISSION;
  const total = side === "BUY" ? gross + fee : gross - fee;
  const maxQty =
    side === "BUY" && limitNum > 0
      ? Math.floor((user?.balance ?? 0) / (limitNum * (1 + COMMISSION)))
      : holding?.qty ?? 0;
  const insufficient =
    side === "BUY" ? total > (user?.balance ?? 0) : qtyNum > (holding?.qty ?? 0);

  const book = useMemo(() => {
    if (!asset) return { asks: [], bids: [] };
    const jitter = (i: number) => ((Math.sin((snap.tick + i) * 12.9898) + 1) / 2) * 0.0008;
    const asks = Array.from({ length: 7 }, (_, i) => {
      const price = asset.price * (1 + (i + 1) * 0.0011 + jitter(i));
      return { price, qty: Math.round(80 + ((snap.tick * 7 + i * 31) % 420)) };
    });
    const bids = Array.from({ length: 7 }, (_, i) => {
      const price = asset.price * (1 - (i + 1) * 0.0011 - jitter(i));
      return { price, qty: Math.round(80 + ((snap.tick * 5 + i * 47) % 460)) };
    });
    return { asks, bids };
  }, [asset, snap.tick]);

  async function watch() {
    if (!asset) return;
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ assetId: asset.id }),
    });
    if (res.status === 401) {
      notify("err", "Войдите, чтобы добавить актив в избранное");
      return;
    }
    const data = (await res.json()) as { watching: boolean };
    notify("ok", data.watching ? `${asset.ticker} добавлен в избранное` : `${asset.ticker} убран из избранного`);
    refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!asset) return;
    if (!user) {
      notify("err", "Войдите, чтобы выставить ордер");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ assetId: asset.id, type: side, qty: qtyNum, limit: limitNum }),
      });
      const data = (await res.json()) as { error?: string; executed?: boolean };
      if (!res.ok) {
        notify("err", data.error || "Не удалось выставить ордер");
      } else {
        notify(
          "ok",
          data.executed
            ? `Ордер исполнен: ${side === "BUY" ? "куплено" : "продано"} ${qtyNum} ${asset.ticker}`
            : `Ордер выставлен: ${side === "BUY" ? "покупка" : "продажа"} ${qtyNum} ${asset.ticker} по ${num(limitNum)} ₽`,
        );
        refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  if (!asset) {
    return (
      <div className="shell" style={{ paddingTop: 168, paddingBottom: 120 }}>
        <div className="asset-missing panel">
          <span className="asset-missing-mark">
            <LogoMark size={44} />
          </span>
          <div className="asset-missing-ticker">«{ticker.toUpperCase()}»</div>
          <b>Актив не найден</b>
          <p className="muted">
            Возможно, тикер изменился или инструмент исключён из листинга.
            Загляните на рынок — там восемь живых инструментов.
          </p>
          <Link href="/market" className="btn btn-primary">
            Вернуться на рынок <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <div className="page-hero" style={{ paddingBottom: 0 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
          <div>
            <div className="asset-title-row">
              <span className={`asset-badge ${badgeClass(asset.categorySlug)}`} style={{ width: 46, height: 46, fontSize: 12 }}>
                {asset.ticker.slice(0, 2)}
              </span>
              <div>
                <h1>{asset.ticker}</h1>
                <div className="nm">{asset.name} · {asset.category}</div>
              </div>
              <button
                className="icon-btn"
                onClick={watch}
                style={{ marginLeft: 6, color: watching ? "var(--gold)" : "var(--faint)" }}
                aria-label="В избранное"
              >
                <Star size={17} filled={watching} />
              </button>
            </div>
            <div className="asset-price-row">
              <span className="big" key={snap.tick}>{num(asset.price)} ₽</span>
              <span className={`change ${asset.changePct >= 0 ? "up" : "down"}`} style={{ fontSize: 12.5 }}>
                {asset.changePct >= 0 ? <TrendUp size={13} /> : <TrendDown size={13} />}
                {pct(asset.changePct)} за сессию
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, fontFamily: "var(--mono)", fontSize: 10, color: "var(--faint)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            <span><span className="muted">VOL </span>{compact(asset.volume)}</span>
            <span><span className="muted">LIVE </span>{live ? "ON" : "SYNC"}</span>
          </div>
        </div>
      </div>

      <div className="asset-layout">
        <div>
          <div className="panel chart-panel">
            <div className="chart-toolbar">
              <div className="range-tabs">
                {RANGES.map((r) => (
                  <button key={r.key} className={range === r.key ? "active" : ""} onClick={() => setRange(r.key)}>
                    {r.label}
                  </button>
                ))}
              </div>
              <span className="hint mono" style={{ fontSize: 10, color: "var(--faint)", letterSpacing: "0.1em" }}>
                ЦЕНА · ₽
              </span>
            </div>
            <PriceChart data={series} ticker={asset.ticker} positive={asset.changePct >= 0} />
            <div className="chart-foot">
              <span>ОТКР {num(asset.open)}</span>
              <span>МАКС {num(sessionHigh)}</span>
              <span>МИН {num(sessionLow)}</span>
              <span>ВОЛАТИЛЬНОСТЬ {num(asset.volatility, 1)}%</span>
            </div>
          </div>

          <div className="stats-row">
            <div className="stat-cell">
              <div className="k">Цена открытия</div>
              <div className="v">{num(asset.open)} ₽</div>
            </div>
            <div className="stat-cell">
              <div className="k">Объём</div>
              <div className="v">{compact(asset.volume)}</div>
            </div>
            <div className="stat-cell">
              <div className="k">Позиция</div>
              <div className="v">{holding ? `${holding.qty} шт` : "—"}</div>
            </div>
            <div className="stat-cell">
              <div className="k">P&L позиции</div>
              <div className={`v ${holding ? (holding.pnl >= 0 ? "up" : "down") : ""}`}>
                {holding ? `${holding.pnl >= 0 ? "+" : ""}${money(holding.pnl)}` : "—"}
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 18 }}>
            <div className="panel-head">
              <h3>События, влияющие на актив</h3>
              <Link href="/news" className="hint" style={{ color: "var(--gold)" }}>Все события</Link>
            </div>
            {assetEvents.length === 0 ? (
              <div className="empty">Актив пока вне новостной повестки.</div>
            ) : (
              <div style={{ padding: 18 }}>
                {assetEvents.map((e) => (
                  <div key={e.id} className="event-card" style={{ marginBottom: 10 }}>
                    <div className="event-card-top">
                      <h3 style={{ fontSize: 14.5 }}>{e.title}</h3>
                      <span className={`sev ${e.severity.toLowerCase()}`}>{severityLabel(e.severity)}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      {e.impacts.map((im) => {
                        const a = snap.assets.find((x) => x.id === im.assetId);
                        return (
                          <span key={im.assetId} className={`impact ${im.percent >= 0 ? "up" : "down"}`}>
                            {a?.ticker} {im.percent >= 0 ? "+" : ""}{im.percent}%
                          </span>
                        );
                      })}
                      <span className="faint" style={{ fontSize: 11, marginLeft: "auto" }}>{timeAgo(e.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="panel trade-panel">
            <div className="panel-head" style={{ padding: 0, border: 0, marginBottom: 14 }}>
              <h3>Торговый терминал</h3>
              <span className="hint">Комиссия 0.1%</span>
            </div>

            <div className="segmented">
              <button className={side === "BUY" ? "active-buy" : ""} onClick={() => { setSide("BUY"); setTouched(false); }}>Купить</button>
              <button className={side === "SELL" ? "active-sell" : ""} onClick={() => { setSide("SELL"); setTouched(false); }}>Продать</button>
            </div>

            <form onSubmit={submit}>
              <div className="field">
                <label>Количество <span className="hint">Доступно: {side === "BUY" ? money(user?.balance ?? 0) : `${holding?.qty ?? 0} ${asset.ticker}`}</span></label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  step={1}
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>

              <div className="quick-row">
                {[25, 50, 75, 100].map((p) => (
                  <button
                    type="button"
                    key={p}
                    className="quick"
                    onClick={() => setQty(String(Math.max(1, Math.floor((maxQty * p) / 100))))}
                  >
                    {p}%
                  </button>
                ))}
              </div>

              <div className="field">
                <label>Лимитная цена <span className="hint">Рынок: {num(asset.price)} ₽</span></label>
                <input
                  className="input"
                  type="number"
                  min={0.01}
                  step={0.01}
                  value={limit}
                  onChange={(e) => { setLimit(e.target.value); setTouched(true); }}
                />
              </div>

              <div className="summary-line">
                <span>Сумма</span>
                <b>{money(gross)}</b>
              </div>
              <div className="summary-line">
                <span>Комиссия 0.1%</span>
                <b>{money(fee)}</b>
              </div>
              <div className="summary-line">
                <span>{side === "BUY" ? "К списанию" : "К зачислению"}</span>
                <b>{money(total)}</b>
              </div>

              <button
                className={`trade-submit ${side === "BUY" ? "buy" : "sell"}`}
                disabled={busy || qtyNum < 1 || limitNum <= 0 || insufficient}
                type="submit"
              >
                {user
                  ? insufficient
                    ? side === "BUY" ? "Недостаточно средств" : "Недостаточно актива"
                    : `${side === "BUY" ? "Купить" : "Продать"} ${qtyNum || 0} ${asset.ticker}`
                  : "Войти, чтобы торговать"}
              </button>

              {!user && (
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <Link href="/login" className="btn btn-ghost btn-sm" style={{ flex: 1 }}>Войти</Link>
                  <Link href="/register" className="btn btn-primary btn-sm" style={{ flex: 1 }}>Создать счёт</Link>
                </div>
              )}
            </form>
          </div>

          <div className="panel" style={{ marginTop: 18 }}>
            <div className="panel-head">
              <h3>Книга заявок</h3>
              <span className="hint">Обновление 2.2с</span>
            </div>
            <div className="book">
              {book.asks.slice().reverse().map((l, i) => (
                <div className="book-row ask" key={`a${i}`}>
                  <span className="fill" style={{ width: `${Math.min(100, l.qty / 6)}%` }} />
                  <span>{num(l.price)}</span>
                  <span>{l.qty}</span>
                  <span className="faint">{num(l.price * l.qty / 1000, 1)}K</span>
                </div>
              ))}
              <div className="book-mid">
                <span>Спред</span>
                <b>{num(asset.price)}</b>
                <span>0.11%</span>
              </div>
              {book.bids.map((l, i) => (
                <div className="book-row bid" key={`b${i}`}>
                  <span className="fill" style={{ width: `${Math.min(100, l.qty / 6)}%` }} />
                  <span>{num(l.price)}</span>
                  <span>{l.qty}</span>
                  <span className="faint">{num(l.price * l.qty / 1000, 1)}K</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
