import { round } from "@/lib/constants";

export function Sparkline({
  data,
  positive,
  width = 96,
  height = 34,
}: {
  data: number[];
  positive: boolean;
  width?: number;
  height?: number;
}) {
  if (!data || data.length < 2) return <svg className="spark" />;
  const slice = data.slice(-48);
  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const span = max - min || 1;
  const step = width / (slice.length - 1);
  const pts = slice.map((v, i) => {
    const x = i * step;
    const y = height - 3 - ((v - min) / span) * (height - 6);
    return [x, y] as const;
  });
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const color = positive ? "#5ee0a0" : "#ff6b7a";
  const last = pts[pts.length - 1];

  return (
    <svg className="spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={area} fill={color} opacity={0.06} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={2.1} fill={color} />
    </svg>
  );
}

export function PriceChart({
  data,
  ticker,
  positive,
}: {
  data: number[];
  ticker: string;
  positive: boolean;
}) {
  const W = 860;
  const H = 320;
  const padX = 8;
  const padTop = 18;
  const padBottom = 18;
  const series = data.length > 1 ? data : [0, 0];
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const lo = min - span * 0.12;
  const hi = max + span * 0.12;
  const range = hi - lo;
  const step = (W - padX * 2) / (series.length - 1);

  const yOf = (v: number) => padTop + (1 - (v - lo) / range) * (H - padTop - padBottom);
  const pts = series.map((v, i) => [padX + i * step, yOf(v)] as const);
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W - padX} ${H - padBottom} L${padX} ${H - padBottom} Z`;
  const color = positive ? "#5ee0a0" : "#ff6b7a";
  const lastY = pts[pts.length - 1][1];
  const lastX = pts[pts.length - 1][0];

  const grid = [0.15, 0.35, 0.55, 0.75, 0.95];

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`График ${ticker}`}>
      <defs>
        <linearGradient id={`area-${ticker}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="70%" stopColor={color} stopOpacity="0.03" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`stroke-${ticker}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="45%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </linearGradient>
        <filter id={`glow-${ticker}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {grid.map((g, i) => (
        <line key={i} x1={0} x2={W} y1={H * g} y2={H * g} stroke="rgba(255,255,255,0.045)" strokeWidth="1" strokeDasharray="2 6" />
      ))}

      <path d={area} fill={`url(#area-${ticker})`} />
      <path d={line} fill="none" stroke={`url(#stroke-${ticker})`} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" filter={`url(#glow-${ticker})`} />
      <line x1={0} x2={W} y1={lastY} y2={lastY} stroke={color} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 5" />
      <circle cx={lastX} cy={lastY} r="8" fill={color} opacity="0.14" />
      <circle cx={lastX} cy={lastY} r="3.2" fill={color} stroke="#060709" strokeWidth="1.5" />
      <text x={W - 6} y={Math.max(14, lastY - 10)} textAnchor="end" fill={color} fontSize="11" fontFamily="var(--mono)">
        {round(series[series.length - 1]).toLocaleString("ru-RU")}
      </text>
    </svg>
  );
}
