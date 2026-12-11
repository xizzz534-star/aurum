import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { HeroVisual } from "@/components/HeroVisual";
import { TickerTape } from "@/components/TickerTape";
import { MarketCards } from "@/components/market";
import { ArrowRight, ArrowUpRight, Bolt, Cpu, Globe, Layers, Radio, Shield, Sparkles, Wallet } from "@/components/icons";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <Reveal className="hero-copy">
            <span className="eyebrow">AURUM · УЧЕБНАЯ БИРЖА</span>
            <h1>
              Почувствуй рынок.
              <br />
              <em>Раньше</em> остальных.
            </h1>
            <p className="lede">
              100 000 ₽ виртуального капитала, живые цены и события, которые
              меняют всё за секунды. Ноль риска — максимум опыта, скорости
              и адреналина.
            </p>
            <div className="cta-row">
              <Link href="/register" className="btn btn-primary">
                Открыть счёт <ArrowRight size={15} />
              </Link>
              <Link href="/market" className="btn btn-ghost">
                Исследовать рынок
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="n">100 000 ₽</div>
                <div className="l">Стартовый капитал</div>
              </div>
              <div className="hero-stat">
                <div className="n">8</div>
                <div className="l">Инструментов</div>
              </div>
              <div className="hero-stat">
                <div className="n">2.2 с</div>
                <div className="l">Реакция рынка</div>
              </div>
              <div className="hero-stat">
                <div className="n">0 ₽</div>
                <div className="l">Реального риска</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <HeroVisual />
          </Reveal>
        </div>
      </section>

      <TickerTape />

      <section className="section">
        <div className="shell">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">MARKET PULSE</span>
                <h2 style={{ marginTop: 14 }}>Рынок сегодня</h2>
              </div>
              <p>
                Четыре инструмента с максимальным оборотом. Цены пересчитываются
                фоновым движком — как на настоящей бирже, только без потерь.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <MarketCards limit={4} />
          </Reveal>
          <Reveal delay={120}>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 22 }}>
              <Link href="/market" className="link-arrow">
                Все инструменты <ArrowUpRight size={14} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="shell">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">THE ENGINE</span>
                <h2 style={{ marginTop: 14 }}>Всё, что нужно для <em className="serif gold">точных решений</em></h2>
              </div>
              <p>
                Мы собрали терминал, который ощущается как продукт уровня Apple,
                и наполнили его механикой настоящего рынка.
              </p>
            </div>
          </Reveal>

          <div className="bento">
            <Reveal className="bento-card span3" delay={0}>
              <div className="bento-grid-lines" />
              <div className="bento-icon"><Radio size={19} /></div>
              <div className="big-num">2.2s</div>
              <div className="big-sub">цикл пересчёта цен</div>
              <h3 style={{ marginTop: 18 }}>Живой движок цен</h3>
              <p>
                Фоновый симулятор каждые 2.2 секунды пересчитывает котировки,
                строит историю и исполняет лимитные ордера, когда цена пересекает
                порог.
              </p>
            </Reveal>

            <Reveal className="bento-card span3" delay={80}>
              <div className="bento-icon"><Bolt size={19} /></div>
              <h3>Рыночные события</h3>
              <p style={{ marginBottom: 16 }}>
                Администратор запускает событие — цены, уведомления и портфели
                реагируют мгновенно. Пожар в дата-центре. Запуск продукта. Запрет
                майнинга.
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span className="impact down">CLNV −18%</span>
                <span className="impact up">TCHX +11%</span>
                <span className="impact down">BTCX −9%</span>
              </div>
            </Reveal>

            <Reveal className="bento-card span2" delay={0}>
              <div className="bento-icon"><Wallet size={19} /></div>
              <h3>Портфель в реальном времени</h3>
              <p>P&L, средняя цена, аллокация и стоимость позиций пересчитываются на каждом тике.</p>
            </Reveal>

            <Reveal className="bento-card span2" delay={70}>
              <div className="bento-icon"><Cpu size={19} /></div>
              <h3>Лимитные ордера</h3>
              <p>Покупка и продажа, комиссия 0.1%, автоматическое исполнение и отмена в один клик.</p>
            </Reveal>

            <Reveal className="bento-card span2" delay={140}>
              <div className="bento-icon"><Shield size={19} /></div>
              <h3>Две роли, чёткие права</h3>
              <p>Trader управляет своими ордерами, Admin видит всё и запускает события. 403 — по делу.</p>
            </Reveal>

            <Reveal className="bento-card span4" delay={0}>
              <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div className="bento-icon"><Layers size={19} /></div>
                  <h3>REST API · v1 / v2</h3>
                  <p>
                    Те же данные, что в интерфейсе: ордера, события и портфель.
                    Версия v2 добавляет комиссию и итоговую сумму к контракту.
                  </p>
                </div>
                <div className="mono" style={{ flex: 1, minWidth: 240, background: "rgba(0,0,0,0.3)", border: "1px solid var(--line-soft)", borderRadius: 12, padding: 16, fontSize: 11, lineHeight: 1.9, color: "var(--muted)" }}>
                  <div><span className="gold">GET</span> /api/v1/orders</div>
                  <div><span className="up">POST</span> /api/v1/orders</div>
                  <div><span className="gold">GET</span> /api/v1/events</div>
                  <div><span className="up">POST</span> /api/admin/events</div>
                  <div style={{ color: "var(--faint)" }}>→ 201 · Location · JSON</div>
                </div>
              </div>
            </Reveal>

            <Reveal className="bento-card span2" delay={80}>
              <div className="bento-icon"><Globe size={19} /></div>
              <h3>Без установки</h3>
              <p>Один браузер, один аккаунт. Позиции и ордера сохраняются между сессиями.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="shell">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">HOW IT WORKS</span>
                <h2 style={{ marginTop: 14 }}>Три шага до <em className="serif gold">первой сделки</em></h2>
              </div>
            </div>
          </Reveal>
          <div className="bento">
            {[
              { n: "01", icon: <Sparkles size={19} />, t: "Откройте счёт", d: "Регистрация занимает меньше минуты. На баланс сразу зачисляется 100 000 ₽." },
              { n: "02", icon: <Bolt size={19} />, t: "Выставьте ордер", d: "Выберите актив, количество и лимитную цену. Ордер исполнится автоматически при пересечении." },
              { n: "03", icon: <Wallet size={19} />, t: "Следите за портфелем", d: "P&L, уведомления и события обновляются в реальном времени — без перезагрузки." },
            ].map((s, i) => (
              <Reveal key={s.n} className="bento-card span2" delay={i * 80}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div className="bento-icon">{s.icon}</div>
                  <span className="serif" style={{ fontSize: 44, color: "rgba(239,194,125,0.18)", lineHeight: 1 }}>{s.n}</span>
                </div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="shell">
          <Reveal>
            <div className="cta-band">
              <div>
                <span className="eyebrow">START THE ENGINE</span>
                <h2 style={{ marginTop: 14 }}>Готовы почувствовать <em>настоящий рынок?</em></h2>
                <p>Виртуальный капитал. Реальная скорость. Опыт, который останется с вами.</p>
              </div>
              <div className="cta-actions">
                <Link href="/register" className="btn btn-primary">Открыть счёт <ArrowRight size={15} /></Link>
                <Link href="/market" className="btn btn-ghost">Смотреть рынок</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
