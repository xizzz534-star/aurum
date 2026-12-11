import Link from "next/link";
import { LogoMark } from "./icons";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand">
              <span className="brand-mark"><LogoMark size={30} /></span>
              <span className="brand-word">AUR<span>U</span>M</span>
            </Link>
            <p>
              Учебная биржа нового поколения. Виртуальный капитал, реальные эмоции
              и рыночные события, которые меняют всё за секунды.
            </p>
          </div>
          <div className="footer-col">
            <h4>Терминал</h4>
            <Link href="/market">Рынок</Link>
            <Link href="/portfolio">Портфель</Link>
            <Link href="/news">События</Link>
            <Link href="/admin">Админ-панель</Link>
          </div>
          <div className="footer-col">
            <h4>Аккаунт</h4>
            <Link href="/login">Вход</Link>
            <Link href="/register">Регистрация</Link>
            <Link href="/portfolio">Мои ордера</Link>
            <Link href="/market">Избранное</Link>
          </div>
          <div className="footer-col">
            <h4>Документы</h4>
            <span style={{ display: "block", color: "var(--faint)", fontSize: 12.5, padding: "5px 0" }}>Правила симуляции</span>
            <span style={{ display: "block", color: "var(--faint)", fontSize: 12.5, padding: "5px 0" }}>Политика данных</span>
            <span style={{ display: "block", color: "var(--faint)", fontSize: 12.5, padding: "5px 0" }}>API · v1 / v2</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 AURUM EXCHANGE · УЧЕБНЫЙ СИМУЛЯТОР</span>
          <span>Не является инвестиционной рекомендацией</span>
          <span>Сделано с точностью до 0.01 ₽</span>
        </div>
      </div>
    </footer>
  );
}
