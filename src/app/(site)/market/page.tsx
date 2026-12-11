import { MarketTable } from "@/components/market";
import { TickerTape } from "@/components/TickerTape";

export default function MarketPage() {
  return (
    <>
      <div className="shell">
        <div className="page-hero">
          <span className="eyebrow">THE MARKET</span>
          <h1>Все инструменты <em>в одном</em> терминале</h1>
          <p>
            Акции, криптовалюта и сырьё. Фильтруйте, ищите по тикеру и открывайте
            сделку в один клик. Цены живые — обновление каждые 2.2 секунды.
          </p>
        </div>
      </div>
      <TickerTape />
      <div className="shell" style={{ paddingTop: 34, paddingBottom: 90 }}>
        <MarketTable />
      </div>
    </>
  );
}
