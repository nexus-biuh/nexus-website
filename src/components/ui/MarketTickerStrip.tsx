import { useEffect, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

export interface MarketQuoteItem {
  symbol: string;
  category: 'FX' | 'COMMODITY' | 'INDEX' | 'FREIGHT';
  price: string;
  unit?: string;
  changePct: number;
}

const INITIAL_QUOTES: MarketQuoteItem[] = [
  { symbol: 'USD/CNY', category: 'FX', price: '7.2418', changePct: 0.14 },
  { symbol: 'EUR/CNY', category: 'FX', price: '7.6582', changePct: 0.28 },
  { symbol: 'EUR/USD', category: 'FX', price: '1.0575', changePct: 0.19 },
  { symbol: 'USD/JPY', category: 'FX', price: '151.42', changePct: -0.36 },
  { symbol: 'LITHIUM CARBONATE (CNY/T)', category: 'COMMODITY', price: '78,500', changePct: 1.64 },
  { symbol: 'LME NICKEL ($/T)', category: 'COMMODITY', price: '15,890', changePct: -0.72 },
  { symbol: 'COPPER ($/T)', category: 'COMMODITY', price: '9,115', changePct: 0.85 },
  { symbol: 'BRENT CRUDE ($/BBL)', category: 'COMMODITY', price: '73.40', changePct: -0.48 },
  { symbol: 'GOLD ($/OZ)', category: 'COMMODITY', price: '2,658.20', changePct: 0.61 },
  { symbol: 'CSI 300', category: 'INDEX', price: '3,946.80', changePct: 0.92 },
  { symbol: 'SSE COMPOSITE', category: 'INDEX', price: '3,342.15', changePct: 0.67 },
  { symbol: 'HANG SENG TECH', category: 'INDEX', price: '4,418.50', changePct: 1.38 },
  { symbol: 'PHLX SEMICON (SOX)', category: 'INDEX', price: '5,028.40', changePct: 1.84 },
  { symbol: 'S&P 500', category: 'INDEX', price: '6,032.10', changePct: 0.41 },
  { symbol: 'DAX 40', category: 'INDEX', price: '19,625.30', changePct: 0.53 },
  { symbol: 'SCFI CONTAINER FREIGHT', category: 'FREIGHT', price: '2,234.60', changePct: 1.12 },
  { symbol: 'BALTIC DRY INDEX', category: 'FREIGHT', price: '1,482.00', changePct: -1.05 },
];

export function MarketTickerStrip() {
  const [quotes, setQuotes] = useState<MarketQuoteItem[]>(INITIAL_QUOTES);

  // Hydrate FX pairs with live reference rates when online (falls back silently if offline)
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);

    async function fetchLiveFx() {
      try {
        const res = await fetch(
          'https://api.frankfurter.app/latest?from=USD&to=CNY,EUR,JPY',
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const json = (await res.json()) as { rates?: Record<string, number> };
        const rates = json.rates;
        if (!rates || cancelled) return;

        const usdCny = rates.CNY;
        const usdEur = rates.EUR;
        const usdJpy = rates.JPY;

        setQuotes((prev) =>
          prev.map((q) => {
            if (q.symbol === 'USD/CNY' && usdCny) {
              return { ...q, price: usdCny.toFixed(4) };
            }
            if (q.symbol === 'EUR/USD' && usdEur) {
              return { ...q, price: (1 / usdEur).toFixed(4) };
            }
            if (q.symbol === 'EUR/CNY' && usdCny && usdEur) {
              return { ...q, price: (usdCny / usdEur).toFixed(4) };
            }
            if (q.symbol === 'USD/JPY' && usdJpy) {
              return { ...q, price: usdJpy.toFixed(2) };
            }
            return q;
          }),
        );
      } catch {
        // Keep curated snapshot quotes seamlessly
      } finally {
        window.clearTimeout(timer);
      }
    }

    void fetchLiveFx();
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  // Duplicate list twice for seamless -50% infinite loop without gaps
  const rollingTrack = [...quotes, ...quotes];

  return (
    <section
      aria-label="Global Markets, Currencies, Commodities & Freight Ticker"
      className="relative w-full overflow-hidden border-b border-rule bg-slate-950 py-2.5 text-slate-100"
    >
      {/* Full-Width End-to-End Infinite Right-to-Left Rolling Treadmill */}
      <div className="animate-nexus-marquee">
          {rollingTrack.map((item, idx) => {
            const isPositive = item.changePct >= 0;
            return (
              <div
                key={`${item.symbol}-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 border-r border-slate-800/90 px-4 font-mono text-xs"
              >
                <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-400">
                  {item.category}
                </span>
                <span className="font-semibold tracking-tight text-slate-100">{item.symbol}</span>
                <span className="text-slate-300">{item.price}</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-semibold ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {isPositive ? '+' : ''}
                  {item.changePct.toFixed(2)}%
                </span>
              </div>
            );
          })}
      </div>
    </section>
  );
}

