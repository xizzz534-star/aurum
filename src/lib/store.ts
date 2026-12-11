import fs from "node:fs";
import path from "node:path";
import { randomUUID, scryptSync, timingSafeEqual, randomBytes } from "node:crypto";
import { COMMISSION, START_BALANCE, round } from "./constants";

/* ------------------------------------------------------------------ */
/*  AURUM — in-process exchange engine with JSON persistence           */
/* ------------------------------------------------------------------ */

export type Role = "ADMIN" | "TRADER";
export type OrderType = "BUY" | "SELL";
export type OrderStatus = "PENDING" | "EXECUTED" | "CANCELLED";
export type Severity = "LOW" | "MEDIUM" | "HIGH";

export type Category = { id: number; name: string; slug: string };

export type Asset = {
  id: number;
  ticker: string;
  name: string;
  price: number;
  prevPrice: number;
  open: number;
  categoryId: number;
  history: number[];
  volume: number;
  volatility: number;
};

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: Role;
  balance: number;
  createdAt: number;
};

export type Order = {
  id: string;
  userId: string;
  assetId: number;
  type: OrderType;
  qty: number;
  limit: number;
  status: OrderStatus;
  createdAt: number;
  executedAt?: number;
  executedPrice?: number;
};

export type Holding = { userId: string; assetId: number; qty: number; avgPrice: number };
export type Watch = { userId: string; assetId: number; addedAt: number };

export type MarketEvent = {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  createdAt: number;
  impacts: { assetId: number; percent: number }[];
  createdBy?: string;
};

export type Notification = {
  id: string;
  userId: string;
  text: string;
  kind: "TRADE" | "MARKET" | "SYSTEM";
  read: boolean;
  createdAt: number;
};

type DB = {
  version: number;
  categories: Category[];
  assets: Asset[];
  users: User[];
  orders: Order[];
  holdings: Holding[];
  watchlist: Watch[];
  events: MarketEvent[];
  notifications: Notification[];
  ticks: number;
};

/* ----------------------------- helpers ----------------------------- */

const HISTORY_LEN = 150;

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = scryptSync(password, salt, 64);
  const original = Buffer.from(hash, "hex");
  return original.length === test.length && timingSafeEqual(original, test);
}

export function makeUser(email: string, name: string, password: string, role: Role): User {
  return {
    id: randomUUID(),
    email: email.toLowerCase(),
    name,
    passwordHash: hashPassword(password),
    role,
    balance: START_BALANCE,
    createdAt: Date.now(),
  };
}

function mulberry(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeHistory(end: number, vol: number, seed: number): number[] {
  const rnd = mulberry(seed);
  const out: number[] = [];
  let p = end;
  for (let i = 0; i < HISTORY_LEN; i++) {
    out.push(round(p));
    p = p / (1 + ((rnd() - 0.48) * vol * 2) / 100);
  }
  return out.reverse();
}

/* ------------------------------ seed ------------------------------- */

function seed(): DB {
  const categories: Category[] = [
    { id: 1, name: "Акции", slug: "equities" },
    { id: 2, name: "Крипто", slug: "crypto" },
    { id: 3, name: "Сырьё", slug: "commodities" },
  ];

  const defs: [string, string, number, number, number, number][] = [
    ["CLNV", "CloudNova", 1, 184.2, 2.2, 1],
    ["TCHX", "TechCorp", 1, 342.8, 1.7, 2],
    ["MDLN", "MediLine", 1, 96.4, 1.4, 3],
    ["AERO", "AeroFly", 1, 58.75, 2.6, 4],
    ["BTCX", "BitCoinX", 2, 67420, 3.4, 5],
    ["ETHX", "EtherX", 2, 3480, 3.0, 6],
    ["OILX", "OilBarrel", 3, 78.35, 2.1, 7],
    ["GOLD", "GoldBar", 3, 2412.6, 1.1, 8],
  ];

  const assets: Asset[] = defs.map(([ticker, name, categoryId, price, vol, seedN]) => ({
    id: seedN,
    ticker,
    name,
    price,
    prevPrice: price,
    open: price,
    categoryId,
    history: makeHistory(price, vol, seedN * 97 + 13),
    volume: Math.round(120_000 + seedN * 37_500),
    volatility: vol,
  }));

  const admin = makeUser("admin@aurum.local", "Александр Волков", "admin123", "ADMIN");
  const trader = makeUser("trader@aurum.local", "Даниэль Ким", "trader123", "TRADER");
  const maria = makeUser("maria@aurum.local", "Мария Соколова", "trader123", "TRADER");
  const ivan = makeUser("ivan@aurum.local", "Иван Лебедев", "trader123", "TRADER");
  const users = [admin, trader, maria, ivan];

  const holdings: Holding[] = [
    { userId: trader.id, assetId: 1, qty: 120, avgPrice: 162.4 },
    { userId: trader.id, assetId: 6, qty: 3, avgPrice: 3310.0 },
    { userId: trader.id, assetId: 8, qty: 2, avgPrice: 2288.5 },
    { userId: maria.id, assetId: 2, qty: 30, avgPrice: 318.0 },
    { userId: maria.id, assetId: 5, qty: 1, avgPrice: 64900 },
    { userId: ivan.id, assetId: 7, qty: 40, avgPrice: 74.1 },
    { userId: ivan.id, assetId: 4, qty: 90, avgPrice: 61.2 },
  ];

  // keep seeded cash coherent with the positions
  trader.balance = 81_499.25;
  maria.balance = 31_400;
  ivan.balance = 96_000;

  const now = Date.now();
  const orders: Order[] = [
    {
      id: randomUUID(), userId: trader.id, assetId: 1, type: "BUY", qty: 20, limit: 172.5,
      status: "PENDING", createdAt: now - 1000 * 60 * 34,
    },
    {
      id: randomUUID(), userId: trader.id, assetId: 3, type: "SELL", qty: 10, limit: 112,
      status: "PENDING", createdAt: now - 1000 * 60 * 71,
    },
    {
      id: randomUUID(), userId: trader.id, assetId: 2, type: "BUY", qty: 4, limit: 338,
      status: "EXECUTED", createdAt: now - 1000 * 60 * 60 * 5,
      executedAt: now - 1000 * 60 * 60 * 4, executedPrice: 336.5,
    },
    {
      id: randomUUID(), userId: maria.id, assetId: 7, type: "BUY", qty: 12, limit: 79.9,
      status: "PENDING", createdAt: now - 1000 * 60 * 18,
    },
    {
      id: randomUUID(), userId: ivan.id, assetId: 4, type: "SELL", qty: 15, limit: 64,
      status: "CANCELLED", createdAt: now - 1000 * 60 * 60 * 9,
    },
  ];

  const watchlist: Watch[] = [
    { userId: trader.id, assetId: 2, addedAt: now - 86400000 * 3 },
    { userId: trader.id, assetId: 5, addedAt: now - 86400000 * 2 },
    { userId: trader.id, assetId: 7, addedAt: now - 86400000 },
    { userId: maria.id, assetId: 1, addedAt: now - 7200000 },
  ];

  const events: MarketEvent[] = [
    {
      id: randomUUID(),
      title: "Пожар в дата-центрах CloudNova",
      description:
        "Крупный сбой инфраструктуры затронул три региона присутствия CloudNova. Инвесторы переоценивают риски, капитал перетекает к конкурентам.",
      severity: "HIGH",
      createdAt: now - 1000 * 60 * 42,
      impacts: [
        { assetId: 1, percent: -18 },
        { assetId: 2, percent: 5 },
      ],
      createdBy: admin.id,
    },
    {
      id: randomUUID(),
      title: "TechCorp представила нейродвижок нового поколения",
      description:
        "Запуск платформы прошёл лучше ожиданий: предзаказы превысили прогноз в четыре раза. Аналитики повышают целевые цены.",
      severity: "MEDIUM",
      createdAt: now - 1000 * 60 * 60 * 4,
      impacts: [{ assetId: 2, percent: 11 }],
      createdBy: admin.id,
    },
    {
      id: randomUUID(),
      title: "Регулятор ограничил майнинг в трёх регионах",
      description:
        "Энергодефицит вынудил власти ввести ограничения. Хешрейт сети падает, криптоактивы под давлением.",
      severity: "HIGH",
      createdAt: now - 1000 * 60 * 60 * 11,
      impacts: [
        { assetId: 5, percent: -9 },
        { assetId: 6, percent: -7 },
      ],
      createdBy: admin.id,
    },
    {
      id: randomUUID(),
      title: "ОПЕК+ сокращает добычу",
      description:
        "Соглашение о добровольном сокращении добычи подтолкнуло нефть вверх. Авиаперевозчики готовятся к росту издержек.",
      severity: "MEDIUM",
      createdAt: now - 1000 * 60 * 60 * 26,
      impacts: [
        { assetId: 7, percent: 8 },
        { assetId: 4, percent: -4 },
      ],
    },
    {
      id: randomUUID(),
      title: "Золото обновляет исторический максимум",
      description:
        "Спрос на защитные активы растёт на фоне неопределённости. Золото пробило ключевое сопротивление.",
      severity: "LOW",
      createdAt: now - 1000 * 60 * 60 * 38,
      impacts: [{ assetId: 8, percent: 5 }],
    },
  ];

  const notifications: Notification[] = [
    {
      id: randomUUID(), userId: trader.id, kind: "MARKET",
      text: "CloudNova: цена снизилась на 18% после новостей о пожаре в дата-центрах.",
      read: false, createdAt: now - 1000 * 60 * 42,
    },
    {
      id: randomUUID(), userId: trader.id, kind: "TRADE",
      text: "Ордер на покупку TCHX исполнен по 336.50 ₽.",
      read: false, createdAt: now - 1000 * 60 * 60 * 4,
    },
    {
      id: randomUUID(), userId: trader.id, kind: "MARKET",
      text: "EtherX: цена снизилась на 7% на фоне ограничений майнинга.",
      read: true, createdAt: now - 1000 * 60 * 60 * 11,
    },
    {
      id: randomUUID(), userId: maria.id, kind: "TRADE",
      text: "Ваш ордер на покупку OILX ожидает исполнения по 79.90 ₽.",
      read: false, createdAt: now - 1000 * 60 * 18,
    },
  ];

  return {
    version: 1,
    categories,
    assets,
    users,
    orders,
    holdings,
    watchlist,
    events,
    notifications,
    ticks: 0,
  };
}

/* --------------------------- persistence --------------------------- */

const DB_FILE = path.join(process.cwd(), "data", "db.json");
const GLOBAL_KEY = "__AURUM_DB__";

type GlobalShape = typeof globalThis & {
  [GLOBAL_KEY]?: DB;
  __AURUM_EMITTER__?: Set<() => void>;
  __AURUM_ENGINE__?: ReturnType<typeof setInterval>;
  __AURUM_ONLINE__?: Set<string>;
  __AURUM_WRITE_TIMER__?: ReturnType<typeof setTimeout>;
};

const g = globalThis as GlobalShape;

function load(): DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as DB;
      if (parsed && parsed.assets?.length && parsed.users?.length) return parsed;
    }
  } catch {
    /* corrupted file — fall through to a fresh seed */
  }
  const fresh = seed();
  persist(fresh);
  return fresh;
}

function persist(db: DB) {
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db));
  } catch {
    /* read-only file systems: keep running in memory */
  }
}

export function getDB(): DB {
  if (!g[GLOBAL_KEY]) g[GLOBAL_KEY] = load();
  ensureEngine();
  return g[GLOBAL_KEY]!;
}

export function save() {
  if (g[GLOBAL_KEY]) persist(g[GLOBAL_KEY]);
}

export function resetDB(): DB {
  g[GLOBAL_KEY] = seed();
  save();
  emit();
  return g[GLOBAL_KEY]!;
}

export function brokerAllowed(db: DB) {
  return db.users.filter((u) => u.role === "TRADER");
}

/* ---------------------------- events ------------------------------ */

export function subscribe(fn: () => void): () => void {
  if (!g.__AURUM_EMITTER__) g.__AURUM_EMITTER__ = new Set();
  g.__AURUM_EMITTER__.add(fn);
  return () => g.__AURUM_EMITTER__?.delete(fn);
}

export function emit() {
  g.__AURUM_EMITTER__?.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore subscriber errors */
    }
  });
}

export function onlineCount(): number {
  return g.__AURUM_ONLINE__?.size ?? 0;
}

export function markOnline(id: string): () => void {
  if (!g.__AURUM_ONLINE__) g.__AURUM_ONLINE__ = new Set();
  g.__AURUM_ONLINE__.add(id);
  emit();
  return () => {
    g.__AURUM_ONLINE__?.delete(id);
    emit();
  };
}

/* ---------------------------- engine ------------------------------ */

function ensureEngine() {
  if (g.__AURUM_ENGINE__) return;
  g.__AURUM_ENGINE__ = setInterval(tick, 2200);
}

function tick() {
  const db = getDB();
  db.ticks += 1;
  for (const a of db.assets) {
    a.prevPrice = a.price;
    const drift = (Math.random() - 0.497) * a.volatility;
    a.price = Math.max(0.5, round(a.price * (1 + drift / 100)));
    a.history.push(a.price);
    if (a.history.length > 240) a.history.shift();
    a.volume += Math.round(Math.random() * 4200);
  }
  const { executed, cancelled } = matchOrders(db);
  const changed = executed + cancelled > 0;
  if (db.ticks % 3 === 0 || changed) {
    save();
    emit();
  }
}

/* ------------------------ trading core --------------------------- */

function findAsset(db: DB, assetId: number) {
  return db.assets.find((a) => a.id === assetId);
}

function holdingOf(db: DB, userId: string, assetId: number) {
  return db.holdings.find((h) => h.userId === userId && h.assetId === assetId);
}

function notify(db: DB, userId: string, text: string, kind: Notification["kind"]) {
  db.notifications.unshift({
    id: randomUUID(),
    userId,
    text,
    kind,
    read: false,
    createdAt: Date.now(),
  });
  if (db.notifications.length > 400) db.notifications.length = 400;
}

function applyBuy(db: DB, user: User, asset: Asset, qty: number, price: number) {
  const total = qty * price;
  const fee = total * COMMISSION;
  if (user.balance < total + fee) return false;
  user.balance = round(user.balance - total - fee);
  const h = holdingOf(db, user.id, asset.id);
  if (h) {
    const newQty = h.qty + qty;
    h.avgPrice = round((h.avgPrice * h.qty + price * qty) / newQty);
    h.qty = newQty;
  } else {
    db.holdings.push({ userId: user.id, assetId: asset.id, qty, avgPrice: price });
  }
  return true;
}

function applySell(db: DB, user: User, asset: Asset, qty: number, price: number) {
  const h = holdingOf(db, user.id, asset.id);
  if (!h || h.qty < qty) return false;
  const total = qty * price;
  const fee = total * COMMISSION;
  user.balance = round(user.balance + total - fee);
  h.qty -= qty;
  if (h.qty <= 0) {
    db.holdings = db.holdings.filter((x) => !(x.userId === user.id && x.assetId === asset.id));
  }
  return true;
}

function execute(db: DB, order: Order, asset: Asset, price: number) {
  const user = db.users.find((u) => u.id === order.userId);
  if (!user) return false;
  const ok =
    order.type === "BUY"
      ? applyBuy(db, user, asset, order.qty, price)
      : applySell(db, user, asset, order.qty, price);
  if (!ok) return false;
  order.status = "EXECUTED";
  order.executedAt = Date.now();
  order.executedPrice = price;
  notify(
    db,
    user.id,
    `Ордер ${order.type === "BUY" ? "на покупку" : "на продажу"} ${asset.ticker} исполнен по ${price.toFixed(2)} ₽.`,
    "TRADE",
  );
  return true;
}

export function matchOrders(db: DB): { executed: number; cancelled: number } {
  let executed = 0;
  let cancelled = 0;
  for (const order of db.orders) {
    if (order.status !== "PENDING") continue;
    const asset = findAsset(db, order.assetId);
    if (!asset) continue;
    const crosses =
      order.type === "BUY" ? asset.price <= order.limit : asset.price >= order.limit;
    if (!crosses) continue;
    if (execute(db, order, asset, asset.price)) {
      executed++;
    } else {
      order.status = "CANCELLED";
      cancelled++;
      const user = db.users.find((u) => u.id === order.userId);
      if (user) {
        notify(
          db,
          user.id,
          `Ордер ${asset.ticker} отменён: недостаточно ${order.type === "BUY" ? "средств" : "актива"}.`,
          "SYSTEM",
        );
      }
    }
  }
  return { executed, cancelled };
}

export type ValidateResult = { ok: true; order: Order } | { ok: false; error: string };

export function createOrder(
  db: DB,
  userId: string,
  input: { assetId: number; type: OrderType; qty: number; limit: number },
): ValidateResult {
  const user = db.users.find((u) => u.id === userId);
  const asset = findAsset(db, input.assetId);
  if (!user) return { ok: false, error: "Пользователь не найден" };
  if (!asset) return { ok: false, error: "Актив не найден" };
  const qty = Math.floor(Number(input.qty));
  const limit = round(Number(input.limit));
  if (!Number.isFinite(qty) || qty < 1 || qty > 10000)
    return { ok: false, error: "Количество должно быть от 1 до 10 000" };
  if (!Number.isFinite(limit) || limit < 0.01 || limit > 1_000_000)
    return { ok: false, error: "Лимитная цена вне допустимого диапазона" };

  if (input.type === "BUY") {
    const need = qty * limit * (1 + COMMISSION);
    if (user.balance < need)
      return { ok: false, error: `Недостаточно средств. Нужно ${round(need).toFixed(2)} ₽` };
  } else {
    const h = holdingOf(db, user.id, asset.id);
    if (!h || h.qty < qty)
      return { ok: false, error: `Недостаточно ${asset.ticker} в портфеле` };
  }

  const order: Order = {
    id: randomUUID(),
    userId,
    assetId: asset.id,
    type: input.type,
    qty,
    limit,
    status: "PENDING",
    createdAt: Date.now(),
  };
  db.orders.unshift(order);

  const marketable =
    input.type === "BUY" ? asset.price <= limit : asset.price >= limit;
  if (marketable) execute(db, order, asset, asset.price);

  save();
  emit();
  return { ok: true, order };
}

export function cancelOrder(db: DB, userId: string, orderId: string, isAdmin: boolean) {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, code: 404, error: "Ордер не найден" };
  if (order.userId !== userId && !isAdmin)
    return { ok: false, code: 403, error: "Недостаточно прав" };
  if (order.status !== "PENDING")
    return { ok: false, code: 400, error: "Отменить можно только активный ордер" };
  order.status = "CANCELLED";
  save();
  emit();
  return { ok: true };
}

export function updateOrder(
  db: DB,
  userId: string,
  orderId: string,
  input: { qty: number; limit: number },
  isAdmin: boolean,
) {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, code: 404, error: "Ордер не найден" };
  if (order.userId !== userId && !isAdmin)
    return { ok: false, code: 403, error: "Недостаточно прав" };
  if (order.status !== "PENDING")
    return { ok: false, code: 400, error: "Изменить можно только активный ордер" };
  const qty = Math.floor(Number(input.qty));
  const limit = round(Number(input.limit));
  if (!Number.isFinite(qty) || qty < 1) return { ok: false, code: 400, error: "Некорректное количество" };
  if (!Number.isFinite(limit) || limit < 0.01) return { ok: false, code: 400, error: "Некорректная цена" };
  order.qty = qty;
  order.limit = limit;
  const asset = findAsset(db, order.assetId);
  if (asset) {
    const marketable =
      order.type === "BUY" ? asset.price <= limit : asset.price >= limit;
    if (marketable) execute(db, order, asset, asset.price);
  }
  save();
  emit();
  return { ok: true };
}

/* --------------------------- watchlist ---------------------------- */

export function toggleWatch(db: DB, userId: string, assetId: number) {
  const idx = db.watchlist.findIndex((w) => w.userId === userId && w.assetId === assetId);
  if (idx >= 0) db.watchlist.splice(idx, 1);
  else db.watchlist.push({ userId, assetId, addedAt: Date.now() });
  save();
  emit();
  return idx < 0;
}

/* ------------------------- market events -------------------------- */

export type EventInput = {
  title: string;
  description: string;
  severity: Severity;
  impacts: { assetId: number; percent: number }[];
  createdBy?: string;
};

export function triggerEvent(db: DB, input: EventInput): MarketEvent | null {
  if (!input.title?.trim() || !input.impacts?.length) return null;
  const impacts = input.impacts
    .filter((i) => findAsset(db, i.assetId) && Number.isFinite(i.percent))
    .map((i) => ({ assetId: i.assetId, percent: Math.max(-60, Math.min(60, i.percent)) }));
  if (!impacts.length) return null;

  const event: MarketEvent = {
    id: randomUUID(),
    title: input.title.trim().slice(0, 150),
    description: (input.description || "").trim().slice(0, 1000),
    severity: input.severity,
    createdAt: Date.now(),
    impacts,
    createdBy: input.createdBy,
  };
  db.events.unshift(event);
  if (db.events.length > 60) db.events.length = 60;

  for (const impact of impacts) {
    const asset = findAsset(db, impact.assetId)!;
    asset.prevPrice = asset.price;
    asset.price = Math.max(
      0.5,
      round(asset.price * (1 + impact.percent / 100)),
    );
    asset.history.push(asset.price);
    if (asset.history.length > 240) asset.history.shift();
    asset.volume += Math.round(Math.abs(impact.percent) * 900 + 3000);

    const affected = new Set<string>();
    db.holdings.filter((h) => h.assetId === asset.id).forEach((h) => affected.add(h.userId));
    db.watchlist.filter((w) => w.assetId === asset.id).forEach((w) => affected.add(w.userId));
    for (const uid of affected) {
      notify(
        db,
        uid,
        `${asset.ticker}: ${impact.percent > 0 ? "рост" : "снижение"} на ${Math.abs(impact.percent)}% — ${event.title}.`,
        "MARKET",
      );
    }
  }

  matchOrders(db);
  save();
  emit();
  return event;
}

/* --------------------------- snapshots ---------------------------- */

export type AssetView = Asset & {
  category: string;
  categorySlug: string;
  changePct: number;
  tickChangePct: number;
};

export type OrderView = Order & { ticker: string; assetName: string };

export type HoldingView = {
  assetId: number;
  ticker: string;
  name: string;
  qty: number;
  avgPrice: number;
  price: number;
  value: number;
  cost: number;
  pnl: number;
  pnlPct: number;
};

export type UserView = {
  id: string;
  name: string;
  email: string;
  role: Role;
  balance: number;
  equity: number;
  invested: number;
  pnl: number;
  pnlPct: number;
  holdings: HoldingView[];
  orders: OrderView[];
  watchlist: number[];
  notifications: Notification[];
  unread: number;
};

export type Snapshot = {
  serverTime: number;
  tick: number;
  online: number;
  categories: Category[];
  assets: AssetView[];
  events: MarketEvent[];
  stats: { volume: number; trades: number; gainers: number; losers: number };
  user: UserView | null;
};

export function assetView(db: DB, a: Asset): AssetView {
  const cat = db.categories.find((c) => c.id === a.categoryId);
  return {
    ...a,
    category: cat?.name ?? "—",
    categorySlug: cat?.slug ?? "other",
    changePct: a.open ? round(((a.price - a.open) / a.open) * 100) : 0,
    tickChangePct: a.prevPrice ? round(((a.price - a.prevPrice) / a.prevPrice) * 100) : 0,
  };
}

export function buildUserView(db: DB, userId: string): UserView | null {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  const holdings: HoldingView[] = db.holdings
    .filter((h) => h.userId === user.id)
    .map((h) => {
      const a = db.assets.find((x) => x.id === h.assetId)!;
      const value = round(h.qty * a.price);
      const cost = round(h.qty * h.avgPrice);
      return {
        assetId: h.assetId,
        ticker: a.ticker,
        name: a.name,
        qty: h.qty,
        avgPrice: h.avgPrice,
        price: a.price,
        value,
        cost,
        pnl: round(value - cost),
        pnlPct: cost ? round(((value - cost) / cost) * 100) : 0,
      };
    })
    .sort((x, y) => y.value - x.value);
  const invested = round(holdings.reduce((s, h) => s + h.value, 0));
  const cost = round(holdings.reduce((s, h) => s + h.cost, 0));
  const equity = round(user.balance + invested);
  const pnl = round(equity - START_BALANCE);

  const orders: OrderView[] = db.orders
    .filter((o) => o.userId === user.id || user.role === "ADMIN")
    .slice(0, 80)
    .map((o) => {
      const a = db.assets.find((x) => x.id === o.assetId);
      return { ...o, ticker: a?.ticker ?? "—", assetName: a?.name ?? "—" };
    });

  const notifications = db.notifications.filter((n) => n.userId === user.id).slice(0, 40);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    balance: round(user.balance),
    equity,
    invested,
    pnl,
    pnlPct: round((pnl / START_BALANCE) * 100),
    holdings,
    orders,
    watchlist: db.watchlist.filter((w) => w.userId === user.id).map((w) => w.assetId),
    notifications,
    unread: notifications.filter((n) => !n.read).length,
  };
}

export function buildSnapshot(db: DB, userId?: string | null): Snapshot {
  const assets = db.assets.map((a) => assetView(db, a));
  const executed = db.orders.filter((o) => o.status === "EXECUTED").length;
  return {
    serverTime: Date.now(),
    tick: db.ticks,
    online: onlineCount(),
    categories: db.categories,
    assets,
    events: db.events.slice(0, 24),
    stats: {
      volume: db.assets.reduce((s, a) => s + a.volume, 0),
      trades: executed,
      gainers: assets.filter((a) => a.changePct >= 0).length,
      losers: assets.filter((a) => a.changePct < 0).length,
    },
    user: userId ? buildUserView(db, userId) : null,
  };
}

export function getSnapshot(userId?: string | null): Snapshot {
  const db = getDB();
  return buildSnapshot(db, userId);
}

export { START_BALANCE, round };
