"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sparkles } from "./icons";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "register" && password !== confirm) {
      setError("Пароли не совпадают");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { email, password } : { name, email, password },
        ),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Что-то пошло не так. Попробуйте ещё раз.");
        return;
      }
      router.refresh();
      window.location.assign("/portfolio");
    } finally {
      setBusy(false);
    }
  }

  function fill(kind: "trader" | "admin") {
    setEmail(kind === "admin" ? "admin@aurum.local" : "trader@aurum.local");
    setPassword(kind === "admin" ? "admin123" : "trader123");
    setError("");
  }

  return (
    <div className="auth-form">
      <div style={{ marginBottom: 22 }}>
        <span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "OPEN AN ACCOUNT"}</span>
      </div>
      <h2 className="form-title" style={{ fontSize: 34, letterSpacing: "-0.04em" }}>
        {mode === "login" ? "Вход в терминал" : "Открыть счёт"}
      </h2>
      <p className="form-sub">
        {mode === "login"
          ? "Продолжите торговать. Рынок не ждёт."
          : "100 000 ₽ виртуального капитала уже ждут вас."}
      </p>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={submit}>
        {mode === "register" && (
          <div className="field">
            <label>Имя и фамилия</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Александр Пушкин" required maxLength={100} />
          </div>
        )}
        <div className="field">
          <label>E-mail</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@aurum.local" required autoComplete="email" />
        </div>
        <div className="field">
          <label>Пароль</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "register" ? "Минимум 6 символов и цифра" : "••••••••"}
            required
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </div>
        {mode === "register" && (
          <div className="field">
            <label>Повторите пароль</label>
            <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Ещё раз" required autoComplete="new-password" />
          </div>
        )}

        <button className="btn btn-primary" type="submit" disabled={busy} style={{ width: "100%", height: 48, marginTop: 6 }}>
          {busy ? "Подключаемся..." : mode === "login" ? "Войти в терминал" : "Создать аккаунт"}
          {!busy && <ArrowRight size={15} />}
        </button>
      </form>

      {mode === "login" && (
        <div className="demo-box">
          <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <Sparkles size={12} /> <b>Демо-доступ</b>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fill("trader")}>Трейдер</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fill("admin")}>Администратор</button>
          </div>
          <div style={{ marginTop: 8 }}>trader@aurum.local · trader123</div>
        </div>
      )}

      <p className="form-note">
        {mode === "login" ? (
          <>Нет аккаунта? <Link href="/register">Открыть счёт</Link></>
        ) : (
          <>Уже с нами? <Link href="/login">Войти</Link></>
        )}
      </p>
    </div>
  );
}
