import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { LogoMark } from "@/components/icons";

export default function LoginPage() {
  return (
    <div className="auth-page">
      <aside className="auth-visual">
        <Link href="/" className="brand">
          <span className="brand-mark"><LogoMark size={34} /></span>
          <span className="brand-word">AUR<span>U</span>M</span>
        </Link>

        <div>
          <div className="quote">
            «Рынок — это устройство для передачи денег от <em>нетерпеливых</em> к терпеливым».
          </div>
          <div className="quote-by">Уоррен Баффет · адаптировано для симуляции</div>
        </div>

        <div className="auth-mini-stats">
          <div>
            <div className="v">100 000 ₽</div>
            <div className="k">Старт</div>
          </div>
          <div>
            <div className="v">8</div>
            <div className="k">Активов</div>
          </div>
          <div>
            <div className="v">0 ₽</div>
            <div className="k">Риска</div>
          </div>
        </div>
      </aside>

      <div className="auth-form-wrap">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
