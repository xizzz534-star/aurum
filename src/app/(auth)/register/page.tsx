import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { LogoMark } from "@/components/icons";

export default function RegisterPage() {
  return (
    <div className="auth-page">
      <aside className="auth-visual">
        <Link href="/" className="brand">
          <span className="brand-mark"><LogoMark size={34} /></span>
          <span className="brand-word">AUR<span>U</span>M</span>
        </Link>

        <div>
          <div className="quote">
            Лучший способ понять рынок — <em>прожить</em> его. Без последствий.
          </div>
          <div className="quote-by">AURUM · учебная биржа</div>
        </div>

        <div className="auth-mini-stats">
          <div>
            <div className="v">2.2 с</div>
            <div className="k">Реакция</div>
          </div>
          <div>
            <div className="v">0.1%</div>
            <div className="k">Комиссия</div>
          </div>
          <div>
            <div className="v">24/7</div>
            <div className="k">Рынок</div>
          </div>
        </div>
      </aside>

      <div className="auth-form-wrap">
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
