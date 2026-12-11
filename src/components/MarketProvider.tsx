"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Snapshot } from "@/lib/store";
import { Check, X } from "./icons";

type ToastKind = "ok" | "err";
type ToastItem = { id: number; kind: ToastKind; text: string };

type Ctx = {
  snap: Snapshot;
  live: boolean;
  refresh: () => Promise<void>;
  notify: (kind: ToastKind, text: string) => void;
};

const MarketCtx = createContext<Ctx | null>(null);

export function useMarket(): Ctx {
  const ctx = useContext(MarketCtx);
  if (!ctx) throw new Error("useMarket must be used inside MarketProvider");
  return ctx;
}

export function MarketProvider({
  initial,
  children,
}: {
  initial: Snapshot;
  children: ReactNode;
}) {
  const [snap, setSnap] = useState<Snapshot>(initial);
  const [live, setLive] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    setSnap(initial);
  }, [initial]);

  useEffect(() => {
    let es: EventSource | null = null;
    let closed = false;

    const connect = () => {
      if (closed) return;
      es = new EventSource("/api/stream");
      es.onopen = () => setLive(true);
      es.onmessage = (event) => {
        try {
          const next = JSON.parse(event.data) as Snapshot;
          if (next && next.assets) {
            setLive(true);
            setSnap(next);
          }
        } catch {
          /* ignore malformed frame */
        }
      };
      es.onerror = () => {
        setLive(false);
        es?.close();
        if (!closed) setTimeout(connect, 2500);
      };
    };

    connect();
    return () => {
      closed = true;
      es?.close();
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/snapshot", { cache: "no-store" });
      if (res.ok) setSnap((await res.json()) as Snapshot);
    } catch {
      /* ignore */
    }
  }, []);

  const notify = useCallback((kind: ToastKind, text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 4200);
  }, []);

  return (
    <MarketCtx.Provider value={{ snap, live, refresh, notify }}>
      {children}
      <div className="toast-host" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            <span className="ic">{t.kind === "ok" ? <Check size={15} /> : <X size={15} />}</span>
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </MarketCtx.Provider>
  );
}
