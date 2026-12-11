const nf = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const nf0 = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

export function money(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return `${nf.format(n)} ₽`;
}

export function money0(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return `${nf0.format(n)} ₽`;
}

export function num(n: number, digits = 2): string {
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

export function compact(n: number): string {
  if (n >= 1_000_000_000) return `${num(n / 1_000_000_000, 2)} млрд`;
  if (n >= 1_000_000) return `${num(n / 1_000_000, 2)} млн`;
  if (n >= 1_000) return `${num(n / 1_000, 1)} тыс.`;
  return num(n, 0);
}

export function pct(n: number, withSign = true): string {
  if (!Number.isFinite(n)) return "—";
  const sign = withSign && n > 0 ? "+" : "";
  return `${sign}${num(n, 2)}%`;
}

const MONTHS = [
  "янв", "фев", "мар", "апр", "мая", "июн",
  "июл", "авг", "сен", "окт", "ноя", "дек",
];

export function dateShort(ts: number): string {
  const d = new Date(ts);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function dateTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${hh}:${mm}`;
}

export function timeAgo(ts: number): string {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return "только что";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} мин назад`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ч назад`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} дн назад`;
  return dateShort(ts);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function severityLabel(s: string): string {
  return s === "HIGH" ? "Критично" : s === "MEDIUM" ? "Важно" : "Заметка";
}
