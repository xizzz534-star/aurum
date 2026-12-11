"use client";

import { useMarket } from "./MarketProvider";
import { Sparkline } from "./charts";
import { num, pct } from "@/lib/format";

export function HeroVisual() {
  const { snap, live } = useMarket();
  const asset = snap.assets.find((a) => a.ticker === "CLNV") ?? snap.assets[0];
  const pnl = snap.user?.pnlPct;

  if (!asset) return null;

  return (
    <div className="hero-visual">
      <div className="orb-glow" />
      <div className="orb">
        <div className="orb-rings" />
        <div className="orb-rings" style={{ animationDuration: "34s", animationDirection: "reverse", opacity: 0.5 }} />
        <div className="orb-core">
          <div className="t">{asset.ticker} · LIVE</div>
          <div className="p" key={snap.tick}>{num(asset.price)}</div>
          <div className="s">{pct(asset.changePct)} за сессию</div>
        </div>
      </div>

      <div className="terminal">
        <div className="terminal-top">
          <div className="dot-row"><i /><i /><i /></div>
          <span className="tk">AURUM TERMINAL · {live ? "STREAM" : "SYNC"}</span>
        </div>
        <div className="terminal-price">
          <b>{num(asset.price)} ₽</b>
          <span className={asset.changePct >= 0 ? "up" : "down"} style={{ fontFamily: "var(--mono)", fontSize: 12 }}>
            {pct(asset.changePct)}
          </span>
        </div>
        <Sparkline data={asset.history} positive={asset.changePct >= 0} width={306} height={66} />
        <div className="terminal-mini">
          <div className="cell">
            <div className="k">Позиция</div>
            <div className="v">{snap.user?.holdings.find((h) => h.assetId === asset.id)?.qty ?? 0} шт</div>
          </div>
          <div className="cell">
            <div className="k">Онлайн</div>
            <div className="v">{Math.max(1, snap.online)} трейдеров</div>
          </div>
        </div>
      </div>

      <div className="floating-pnl">
        <div className="k">Портфель</div>
        <div className="v">{pnl !== undefined ? pct(pnl) : "+18.42%"}</div>
      </div>
    </div>
  );
}
