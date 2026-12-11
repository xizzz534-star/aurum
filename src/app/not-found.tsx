import Link from "next/link";
import { ArrowRight, LogoMark } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="page" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ textAlign: "center", maxWidth: 480 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <span className="brand-mark" style={{ width: 52, height: 52 }}>
            <LogoMark size={52} />
          </span>
        </div>
        <span className="eyebrow" style={{ justifyContent: "center" }}>404 · ROUTE NOT FOUND</span>
        <h1 style={{ fontSize: "clamp(40px, 7vw, 72px)", letterSpacing: "-0.05em", fontWeight: 560, margin: "16px 0 14px", lineHeight: 1 }}>
          Такого <em className="serif gold">тикера</em> нет
        </h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
          Страница растворилась в потоке котировок. Вернитесь на рынок —
          там всегда есть движение.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <Link href="/" className="btn btn-primary">На главную <ArrowRight size={15} /></Link>
          <Link href="/market" className="btn btn-ghost">Открыть рынок</Link>
        </div>
      </div>
    </div>
  );
}
