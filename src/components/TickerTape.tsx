"use client";

import { useMarket } from "./MarketProvider";
import { num, pct } from "@/lib/format";

export function TickerTape() {
  const { snap } = useMarket();
  const items = [...snap.assets, ...snap.assets];

  return (
    <div className="ticker" aria-label="Лента рынка">
      <div className="ticker-track">
        {items.map((a, i) => (
          <span className="ticker-item" key={`${a.id}-${i}`}>
            <span className="tk">{a.ticker}</span>
            <span className="pr">{num(a.price)}</span>
            <span className={a.changePct >= 0 ? "up" : "down"} style={{ fontSize: 11.5, fontFamily: "var(--mono)" }}>
              {pct(a.changePct)}
            </span>
            <span style={{ color: "var(--line)", marginLeft: 4 }}>·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
