"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useMarket } from "./MarketProvider";
import { initials, money, timeAgo } from "@/lib/format";
import { Bell, LogoMark, Logout, Menu, Search, X } from "./icons";

const LINKS = [
  { href: "/market", label: "Рынок" },
  { href: "/news", label: "События" },
  { href: "/portfolio", label: "Портфель" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { snap, live, refresh } = useMarket();
  const user = snap.user;
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenu(false);
    setBell(false);
  }, [pathname]);

  const links = user?.role === "ADMIN" ? [...LINKS, { href: "/admin", label: "Админ" }] : LINKS;

  async function markAll() {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    refresh();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="shell header-inner">
          <Link href="/" className="brand" aria-label="AURUM — на главную">
            <span className="brand-mark"><LogoMark /></span>
            <span className="brand-word">AUR<span>U</span>M</span>
          </Link>

          <nav className="nav">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? "active" : ""}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="header-right">
            <span className="chip" title="Статус соединения">
              <span className="live-dot" style={{ background: live ? "var(--up)" : "var(--faint)" }} />
              <span>{live ? "LIVE" : "SYNC"}</span>
            </span>

            {user ? (
              <>
                <span className="chip balance">
                  <span className="muted">Баланс</span>
                  <span className="val">{money(user.balance)}</span>
                </span>

                <div style={{ position: "relative" }}>
                  <button className="icon-btn" onClick={() => setBell((v) => !v)} aria-label="Уведомления">
                    <Bell size={17} />
                    {user.unread > 0 && <span className="badge">{user.unread}</span>}
                  </button>
                  {bell && (
                    <div className="notif-pop">
                      <div className="notif-head">
                        <b>Уведомления</b>
                        {user.unread > 0 && (
                          <button className="notif-mark" onClick={markAll}>Прочитать все</button>
                        )}
                      </div>
                      <div className="notif-list">
                        {user.notifications.length === 0 && (
                          <div className="notif-empty">Пока тихо. Рынок наблюдает.</div>
                        )}
                        {user.notifications.slice(0, 8).map((n) => (
                          <div key={n.id} className={`notif-item ${n.read ? "" : "unread"}`}>
                            <span className={`notif-dot ${n.kind.toLowerCase()}`} />
                            <div>
                              <div className="notif-text">{n.text}</div>
                              <div className="notif-time">{timeAgo(n.createdAt)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Link href="/portfolio" className="avatar" title={user.name}>
                  {initials(user.name)}
                </Link>
                <button className="icon-btn" onClick={logout} aria-label="Выйти">
                  <Logout size={16} />
                </button>
              </>
            ) : (
              <>
                <Link href="/market" className="icon-btn" aria-label="Рынок"><Search size={16} /></Link>
                <Link href="/login" className="btn btn-ghost btn-sm">Войти</Link>
                <Link href="/register" className="btn btn-primary btn-sm">Открыть счёт</Link>
              </>
            )}

            <button className="icon-btn menu-toggle" onClick={() => setMenu(true)} aria-label="Меню">
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-nav ${menu ? "open" : ""}`}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
          <span className="brand-mark"><LogoMark size={30} /></span>
          <button className="icon-btn close" onClick={() => setMenu(false)} aria-label="Закрыть"><X size={18} /></button>
        </div>
        <Link href="/">Главная</Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href}>{l.label}</Link>
        ))}
        <div style={{ marginTop: 28, display: "flex", gap: 10 }}>
          {user ? (
            <button className="btn btn-ghost" onClick={logout}>Выйти</button>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost">Войти</Link>
              <Link href="/register" className="btn btn-primary">Открыть счёт</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
