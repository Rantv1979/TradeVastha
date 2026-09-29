import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bitcoin,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Crosshair,
  Crown,
  Gauge,
  Gem,
  Layers3,
  LayoutDashboard,
  ListFilter,
  Menu,
  Minus,
  MoreHorizontal,
  PanelLeft,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

type Market = 'Indian Stocks' | 'Crypto' | 'Gold';
type Timeframe = '5m' | '15m' | '1H' | '4H';
type Bias = 'Bullish' | 'Bearish' | 'Neutral';

type Scan = {
  symbol: string;
  name: string;
  price: string;
  change: string;
  bias: Bias;
  score: number;
  setup: string;
  entry: string;
  target: string;
  sl: string;
  rr: string;
  sweep: string;
  regime: string;
  updated: string;
};

type BookLevel = {
  price: string;
  qty: string;
};

type LiveMarket = {
  marketSymbol: string;
  displaySymbol: string;
  lastPrice: number;
  changePercent: number;
  bidPrice: number;
  askPrice: number;
  bids: BookLevel[];
  asks: BookLevel[];
  status: 'live' | 'error';
  updatedAt: string;
};

const marketSymbols: Record<Market, string[]> = {
  'Indian Stocks': ['NIFTY 50', 'BANKNIFTY', 'RELIANCE', 'HDFCBANK', 'TATA MOTORS'],
  Crypto: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'XRP/USDT'],
  Gold: ['XAU/USD', 'MCX GOLD', 'XAG/USD', 'COPPER', 'BRENT'],
};

const marketDescriptions: Record<Market, string> = {
  'Indian Stocks': 'NSE cash + index futures',
  Crypto: 'Perpetuals · 24/7',
  Gold: 'Metals · spot & futures',
};

const baseScans: Record<Market, Scan[]> = {
  'Indian Stocks': [
    { symbol: 'NIFTY 50', name: 'Nifty 50 Index', price: '23,486.20', change: '+0.82%', bias: 'Bullish', score: 86, setup: 'OB reclaim', entry: '23,462.00', target: '23,640.00', sl: '23,372.00', rr: '1 : 2.0', sweep: 'Sell-side', regime: 'Trend / ADX 29', updated: '12s ago' },
    { symbol: 'BANKNIFTY', name: 'Nifty Bank', price: '51,284.55', change: '+0.44%', bias: 'Bullish', score: 79, setup: 'FVG fill', entry: '51,240.00', target: '51,580.00', sl: '51,070.00', rr: '1 : 2.0', sweep: 'Asia low', regime: 'Trend / ADX 24', updated: '18s ago' },
    { symbol: 'RELIANCE', name: 'Reliance Industries', price: '1,448.70', change: '-0.28%', bias: 'Bearish', score: 73, setup: 'Premium OB', entry: '1,452.00', target: '1,420.00', sl: '1,468.00', rr: '1 : 2.0', sweep: 'Buy-side', regime: 'Range / ADX 18', updated: '24s ago' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank', price: '1,711.40', change: '+0.19%', bias: 'Neutral', score: 68, setup: 'EQH raid', entry: '1,714.00', target: '1,744.00', sl: '1,698.00', rr: '1 : 1.9', sweep: 'Unconfirmed', regime: 'Range / ADX 16', updated: '31s ago' },
    { symbol: 'TATA MOTORS', name: 'Tata Motors', price: '982.15', change: '+1.12%', bias: 'Bullish', score: 81, setup: 'Discount FVG', entry: '978.00', target: '1,012.00', sl: '961.00', rr: '1 : 2.0', sweep: 'Sell-side', regime: 'Trend / ADX 31', updated: '39s ago' },
  ],
  Crypto: [
    { symbol: 'BTC/USDT', name: 'Bitcoin / Tether', price: '104,284.60', change: '+1.74%', bias: 'Bullish', score: 91, setup: '4H OB retest', entry: '104,120.00', target: '106,880.00', sl: '102,740.00', rr: '1 : 2.0', sweep: 'Sell-side', regime: 'Trend / ADX 34', updated: '8s ago' },
    { symbol: 'ETH/USDT', name: 'Ethereum / Tether', price: '2,516.84', change: '+0.62%', bias: 'Bullish', score: 78, setup: 'FVG continuation', entry: '2,508.00', target: '2,584.00', sl: '2,470.00', rr: '1 : 2.0', sweep: 'London low', regime: 'Trend / ADX 27', updated: '14s ago' },
    { symbol: 'SOL/USDT', name: 'Solana / Tether', price: '151.28', change: '-1.08%', bias: 'Bearish', score: 84, setup: 'Liquidity rejection', entry: '151.00', target: '145.60', sl: '153.70', rr: '1 : 2.0', sweep: 'Buy-side', regime: 'Trend / ADX 30', updated: '27s ago' },
    { symbol: 'BNB/USDT', name: 'BNB / Tether', price: '659.20', change: '+0.11%', bias: 'Neutral', score: 64, setup: 'Mid-range', entry: '660.00', target: '674.00', sl: '651.00', rr: '1 : 1.6', sweep: 'None', regime: 'Range / ADX 14', updated: '43s ago' },
    { symbol: 'XRP/USDT', name: 'XRP / Tether', price: '2.1824', change: '+2.31%', bias: 'Bullish', score: 75, setup: 'Breaker block', entry: '2.1760', target: '2.2400', sl: '2.1440', rr: '1 : 2.0', sweep: 'Sell-side', regime: 'Trend / ADX 26', updated: '51s ago' },
  ],
  Gold: [
    { symbol: 'XAU/USD', name: 'Gold Spot / US Dollar', price: '3,337.84', change: '+0.36%', bias: 'Bullish', score: 88, setup: 'Discount OB', entry: '3,334.20', target: '3,368.00', sl: '3,317.30', rr: '1 : 2.0', sweep: 'Sell-side', regime: 'Trend / ADX 28', updated: '11s ago' },
    { symbol: 'MCX GOLD', name: 'Gold August Futures', price: '96,842', change: '-0.12%', bias: 'Bearish', score: 76, setup: 'Premium rejection', entry: '96,880', target: '96,240', sl: '97,200', rr: '1 : 2.0', sweep: 'Buy-side', regime: 'Trend / ADX 23', updated: '19s ago' },
    { symbol: 'XAG/USD', name: 'Silver Spot / US Dollar', price: '36.54', change: '+1.28%', bias: 'Bullish', score: 72, setup: 'FVG rebalance', entry: '36.48', target: '37.10', sl: '36.17', rr: '1 : 2.0', sweep: 'Asia low', regime: 'Trend / ADX 25', updated: '32s ago' },
    { symbol: 'COPPER', name: 'Copper CFD', price: '4.7420', change: '-0.42%', bias: 'Neutral', score: 61, setup: 'Equal highs', entry: '4.7350', target: '4.8200', sl: '4.6850', rr: '1 : 1.7', sweep: 'Unconfirmed', regime: 'Range / ADX 15', updated: '44s ago' },
    { symbol: 'BRENT', name: 'Brent Crude', price: '71.18', change: '+0.71%', bias: 'Bullish', score: 69, setup: 'BOS retest', entry: '71.05', target: '72.30', sl: '70.42', rr: '1 : 2.0', sweep: 'Sell-side', regime: 'Trend / ADX 22', updated: '58s ago' },
  ],
};

const timeframePulse: Record<Timeframe, { bias: Bias; score: number; move: string }> = {
  '5m': { bias: 'Bullish', score: 83, move: '+0.48%' },
  '15m': { bias: 'Bullish', score: 86, move: '+0.82%' },
  '1H': { bias: 'Bullish', score: 78, move: '+0.61%' },
  '4H': { bias: 'Neutral', score: 71, move: '+0.17%' },
};

const liveMarketConfig: Record<'Crypto' | 'Gold', { symbol: string; displaySymbol: string; sourceLabel: string }> = {
  Crypto: { symbol: 'BTCUSDT', displaySymbol: 'BTC/USDT', sourceLabel: 'Bitcoin / Tether' },
  Gold: { symbol: 'PAXGUSDT', displaySymbol: 'PAXG/USDT', sourceLabel: 'Gold token / Tether' },
};

function formatLivePrice(value: number, symbol: string) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: symbol === 'PAXGUSDT' ? 2 : 2,
    maximumFractionDigits: symbol === 'PAXGUSDT' ? 2 : 2,
  }).format(value);
}

function useLiveMarket(market: Market) {
  const [liveMarket, setLiveMarket] = useState<LiveMarket | null>(null);

  useEffect(() => {
    const config = market === 'Crypto' || market === 'Gold' ? liveMarketConfig[market] : null;
    if (!config) {
      setLiveMarket(null);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const [tickerResponse, depthResponse] = await Promise.all([
          fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${config.symbol}`),
          fetch(`https://api.binance.com/api/v3/depth?symbol=${config.symbol}&limit=5`),
        ]);
        if (!tickerResponse.ok || !depthResponse.ok) throw new Error('Live feed unavailable');
        const ticker = await tickerResponse.json() as {
          lastPrice: string;
          priceChangePercent: string;
          bidPrice: string;
          askPrice: string;
        };
        const depth = await depthResponse.json() as {
          bids: [string, string][];
          asks: [string, string][];
        };
        if (cancelled) return;
        setLiveMarket({
          marketSymbol: config.symbol,
          displaySymbol: config.displaySymbol,
          lastPrice: Number(ticker.lastPrice),
          changePercent: Number(ticker.priceChangePercent),
          bidPrice: Number(ticker.bidPrice),
          askPrice: Number(ticker.askPrice),
          bids: depth.bids.map(([price, qty]) => ({ price, qty })),
          asks: depth.asks.map(([price, qty]) => ({ price, qty })),
          status: 'live',
          updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        });
      } catch {
        if (!cancelled) setLiveMarket((current) => current ? { ...current, status: 'error' } : null);
      }
    };
    void load();
    const refreshTimer = window.setInterval(load, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
    };
  }, [market]);

  return liveMarket;
}

function IconMark() {
  return (
    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#d6ff45] text-[#161a2b] shadow-[0_0_28px_rgba(214,255,69,.18)]">
      <Crosshair className="h-5 w-5" strokeWidth={2.5} />
      <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#ff7568]" />
    </div>
  );
}

function NavRail({ onCollapse }: { onCollapse: () => void }) {
  return (
    <aside className="hidden w-[86px] shrink-0 flex-col items-center border-r border-[#293044] bg-[#171a2d] py-5 md:flex">
      <button aria-label="Collapse navigation" data-testid="button-collapse-navigation" onClick={onCollapse} className="mb-11 rounded-xl p-2 text-[#8e96b1] transition hover:bg-[#242941] hover:text-[#eff0d8]">
        <PanelLeft className="h-5 w-5" />
      </button>
      <nav className="flex flex-1 flex-col items-center gap-4">
        <button data-testid="button-dashboard" className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#d6ff45] text-[#171a2d] shadow-[0_5px_20px_rgba(214,255,69,.13)]"><LayoutDashboard className="h-5 w-5" /></button>
        <button data-testid="button-markets" className="flex h-11 w-11 items-center justify-center rounded-xl text-[#8e96b1] transition hover:bg-[#242941] hover:text-[#d6ff45]"><BarChart3 className="h-5 w-5" /></button>
        <button data-testid="button-watchlist" className="flex h-11 w-11 items-center justify-center rounded-xl text-[#8e96b1] transition hover:bg-[#242941] hover:text-[#d6ff45]"><ListFilter className="h-5 w-5" /></button>
        <button data-testid="button-playbook" className="flex h-11 w-11 items-center justify-center rounded-xl text-[#8e96b1] transition hover:bg-[#242941] hover:text-[#d6ff45]"><BookOpen className="h-5 w-5" /></button>
        <button data-testid="button-alerts" className="relative flex h-11 w-11 items-center justify-center rounded-xl text-[#8e96b1] transition hover:bg-[#242941] hover:text-[#d6ff45]"><Bell className="h-5 w-5" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ff7568]" /></button>
      </nav>
      <div className="flex flex-col items-center gap-4">
        <button data-testid="button-settings" className="flex h-11 w-11 items-center justify-center rounded-xl text-[#8e96b1] transition hover:bg-[#242941] hover:text-[#d6ff45]"><Settings2 className="h-5 w-5" /></button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#48516d] bg-[#282e48] text-xs font-bold text-[#d6ff45]">AK</div>
      </div>
    </aside>
  );
}

function CandleChart({ bearish }: { bearish: boolean }) {
  const candles = [
    [24, 52, 34, 40], [39, 44, 28, 34], [54, 38, 22, 29], [69, 34, 18, 26],
    [84, 41, 23, 37], [99, 47, 31, 40], [114, 39, 25, 30], [129, 32, 15, 23],
    [144, 27, 12, 19], [159, 36, 21, 31], [174, 31, 14, 20], [189, 24, 8, 16],
    [204, 31, 15, 25], [219, 35, 18, 29], [234, 26, 10, 20], [249, 21, 7, 14],
    [264, 26, 10, 22], [279, 18, 4, 11], [294, 22, 8, 17], [309, 16, 3, 10],
    [324, 20, 7, 14], [339, 14, 2, 8],
  ];
  return (
    <div className="terminal-grid relative h-[280px] overflow-hidden rounded-xl border border-[#2b334a] bg-[#15192b]">
      <div className="absolute left-3 top-3 z-10 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#8e96b1]">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#d6ff45]" /> Live structure</span>
        <span className="text-[#58617d]">15m</span>
      </div>
      <div className="absolute left-[16%] top-[31%] h-px w-[68%] border-t border-dashed border-[#d6ff45]/50"><span className="absolute -top-5 right-0 rounded bg-[#313a3c] px-1.5 py-0.5 text-[9px] text-[#d6ff45]">EQH 23,520</span></div>
      <div className="absolute left-[26%] top-[66%] h-14 w-[42%] rounded bg-[#ff7568]/10 ring-1 ring-inset ring-[#ff7568]/20"><span className="absolute -top-4 left-1 text-[9px] font-medium text-[#ff7568]">FVG · 23,408—23,432</span></div>
      <svg viewBox="0 0 360 150" preserveAspectRatio="none" className="absolute inset-x-4 bottom-7 top-8 h-[210px] w-[calc(100%-32px)]">
        <polyline points={bearish ? '10,45 38,35 66,40 92,28 119,50 145,58 172,43 198,70 224,64 251,88 277,76 305,102 340,90' : '10,108 38,96 66,102 92,81 119,88 145,70 172,78 198,52 224,62 251,37 277,48 305,20 340,28'} fill="none" stroke={bearish ? '#ff7568' : '#d6ff45'} strokeWidth="1.1" strokeOpacity=".42" strokeDasharray="3 3" />
        {candles.map(([x, high, low, close], index) => {
          const open = index % 3 === 0 ? close + 6 : close - 5;
          const up = close < open;
          return <g key={x}><line x1={x} x2={x} y1={high} y2={low} stroke={up ? '#d6ff45' : '#ff7568'} strokeWidth="1" /><rect x={x - 3.5} y={Math.min(open, close)} width="7" height={Math.max(4, Math.abs(open - close))} rx="1" fill={up ? '#d6ff45' : '#ff7568'} fillOpacity=".9" /></g>;
        })}
      </svg>
      <div className="absolute bottom-2 left-4 right-4 flex justify-between text-[9px] text-[#69728c]"><span>09:15</span><span>11:30</span><span>13:45</span><span>15:15</span></div>
      <div className="absolute right-3 top-[48%] rounded bg-[#d6ff45] px-1.5 py-1 text-[10px] font-bold text-[#171a2d]">23,486.20</div>
    </div>
  );
}

function BiasChip({ bias }: { bias: Bias }) {
  if (bias === 'Bearish') return <span className="inline-flex items-center gap-1 rounded-md bg-[#ff7568]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-[#ff8b80]"><ArrowDownRight className="h-3 w-3" /> Bearish</span>;
  if (bias === 'Neutral') return <span className="inline-flex items-center gap-1 rounded-md bg-[#8e96b1]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-[#aab0c3]"><Minus className="h-3 w-3" /> Neutral</span>;
  return <span className="inline-flex items-center gap-1 rounded-md bg-[#d6ff45]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-[#d6ff45]"><ArrowUpRight className="h-3 w-3" /> Bullish</span>;
}

function LiveTape({ liveMarket }: { liveMarket: LiveMarket }) {
  const positive = liveMarket.changePercent >= 0;
  return (
    <section className="room-in room-in-3 mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.62fr)]">
      <div className="rounded-xl border border-[#293044] bg-[#171a2d] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2">
              <span className="live-dot h-2 w-2 rounded-full bg-[#d6ff45]" />
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#d6ff45]">Live market feed</p>
              <span className="rounded bg-[#d6ff45]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#d6ff45]">Streaming</span>
            </div>
            <div className="mt-3 flex items-end gap-3">
              <h3 className="mono text-2xl font-medium tracking-[-.06em] text-[#eff0d8]">{formatLivePrice(liveMarket.lastPrice, liveMarket.marketSymbol)}</h3>
              <span className={`mono mb-1 text-xs font-medium ${positive ? 'text-[#d6ff45]' : 'text-[#ff8b80]'}`}>{positive ? '+' : ''}{liveMarket.changePercent.toFixed(2)}%</span>
            </div>
            <p className="mt-1 text-[10px] text-[#69728c]">{liveMarket.displaySymbol} · public Binance spot feed · updated {liveMarket.updatedAt}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[250px]">
            <div className="rounded-lg border border-[#293044] bg-[#1b2034] p-3">
              <p className="text-[9px] uppercase tracking-[.1em] text-[#69728c]">Best bid</p>
              <p className="mono mt-1 text-xs text-[#8fe5f0]">{formatLivePrice(liveMarket.bidPrice, liveMarket.marketSymbol)}</p>
            </div>
            <div className="rounded-lg border border-[#293044] bg-[#1b2034] p-3">
              <p className="text-[9px] uppercase tracking-[.1em] text-[#69728c]">Best ask</p>
              <p className="mono mt-1 text-xs text-[#ffb86b]">{formatLivePrice(liveMarket.askPrice, liveMarket.marketSymbol)}</p>
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-5 border-t border-[#293044] pt-4 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between text-[9px] font-bold uppercase tracking-[.14em] text-[#69728c]"><span>Bid depth</span><span className="text-[#8fe5f0]">buyers</span></div>
            <div className="space-y-1.5">
              {liveMarket.bids.map((level, index) => <div key={`${level.price}-${index}`} className="book-row book-bid flex items-center justify-between rounded px-2 py-1.5 text-[10px]"><span className="mono text-[#8fe5f0]">{formatLivePrice(Number(level.price), liveMarket.marketSymbol)}</span><span className="mono text-[#aab0c3]">{Number(level.qty).toFixed(4)}</span></div>)}
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-[9px] font-bold uppercase tracking-[.14em] text-[#69728c]"><span>Ask depth</span><span className="text-[#ffb86b]">sellers</span></div>
            <div className="space-y-1.5">
              {liveMarket.asks.map((level, index) => <div key={`${level.price}-${index}`} className="book-row book-ask flex items-center justify-between rounded px-2 py-1.5 text-[10px]"><span className="mono text-[#ffb86b]">{formatLivePrice(Number(level.price), liveMarket.marketSymbol)}</span><span className="mono text-[#aab0c3]">{Number(level.qty).toFixed(4)}</span></div>)}
            </div>
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-[#293044] bg-[#171a2d] p-4 sm:p-5">
        <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#69728c]">Feed status</p><h3 className="mt-1 text-sm font-extrabold">Signal bridge online</h3></div><Activity className="h-4 w-4 text-[#d6ff45]" /></div>
        <div className="mt-5 space-y-4">
          {[
            ['Price stream', 'Live', '#d6ff45'],
            ['Order book', '5 levels', '#8fe5f0'],
            ['24h momentum', `${positive ? '+' : ''}${liveMarket.changePercent.toFixed(2)}%`, positive ? '#d6ff45' : '#ff7568'],
            ['Proxy instrument', liveMarket.displaySymbol, '#d6a6ff'],
          ].map(([label, value, color]) => <div key={label} className="flex items-center justify-between border-b border-[#293044] pb-3 text-[10px]"><span className="text-[#69728c]">{label}</span><span className="mono font-medium" style={{ color }}>{value}</span></div>)}
        </div>
        <div className="mt-5 rounded-lg border border-[#39415a] bg-[#1d2236] p-3 text-[10px] leading-5 text-[#8e96b1]">The SMC scanner uses this live price stream to recalculate the visible entry, target, stop loss, and directional bias. Gold is represented by PAXG/USDT, a spot-backed gold proxy.</div>
      </div>
    </section>
  );
}

function AppHome() {
  const [market, setMarket] = useState<Market>('Indian Stocks');
  const [timeframe, setTimeframe] = useState<Timeframe>('15m');
  const [selectedSymbol, setSelectedSymbol] = useState('NIFTY 50');
  const [activeScan, setActiveScan] = useState('NIFTY 50');
  const [cleared, setCleared] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [railOpen, setRailOpen] = useState(false);
  const [lastRefresh, setLastRefresh] = useState('just now');
  const liveMarket = useLiveMarket(market);

  const scans = useMemo(() => {
    const nextScans = baseScans[market].map((scan, index) => ({
      ...scan,
      score: Math.max(58, Math.min(94, scan.score + ((refreshTick + index) % 3) - 1)),
    }));
    if (!liveMarket || (market !== 'Crypto' && market !== 'Gold')) return nextScans;
    const livePrice = liveMarket.lastPrice;
    const positive = liveMarket.changePercent >= 0;
    const bias: Bias = liveMarket.changePercent > 0.35 ? 'Bullish' : liveMarket.changePercent < -0.35 ? 'Bearish' : 'Neutral';
    const distance = liveMarket.marketSymbol === 'PAXGUSDT' ? 0.008 : 0.018;
    nextScans[0] = {
      ...nextScans[0],
      symbol: liveMarket.displaySymbol,
      name: liveMarket.marketSymbol === 'PAXGUSDT' ? 'Gold spot proxy · PAXG/USDT' : 'Bitcoin / Tether · BTC/USDT',
      price: formatLivePrice(livePrice, liveMarket.marketSymbol),
      change: `${positive ? '+' : ''}${liveMarket.changePercent.toFixed(2)}%`,
      bias,
      score: Math.max(58, Math.min(94, Math.round(76 + Math.abs(liveMarket.changePercent) * 5))),
      setup: bias === 'Neutral' ? 'Range watch' : `${bias} momentum`,
      entry: formatLivePrice(livePrice, liveMarket.marketSymbol),
      target: formatLivePrice(livePrice * (positive ? 1 + distance * 2 : 1 - distance * 2), liveMarket.marketSymbol),
      sl: formatLivePrice(livePrice * (positive ? 1 - distance : 1 + distance), liveMarket.marketSymbol),
      rr: '1 : 2.0',
      sweep: 'Live price stream',
      regime: `24h momentum / ${timeframe}`,
      updated: `live · ${liveMarket.updatedAt}`,
    };
    return nextScans;
  }, [liveMarket, market, refreshTick, timeframe]);
  const selected = scans.find((scan) => scan.symbol === activeScan) ?? scans[0];
  const pulse = timeframePulse[timeframe];

  const selectMarket = (nextMarket: Market) => {
    setMarket(nextMarket);
    const nextSymbol = marketSymbols[nextMarket][0];
    setSelectedSymbol(nextSymbol);
    setActiveScan(nextSymbol);
    setCleared(false);
  };
  const selectScan = (symbol: string) => {
    setSelectedSymbol(symbol);
    setActiveScan(symbol);
    setCleared(false);
  };
  const refresh = () => {
    setRefreshTick((value) => value + 1);
    setLastRefresh('just now');
  };

  return (
    <div className="min-h-[100dvh] bg-[#111426] text-[#eff0d8]">
      <div className="flex min-h-[100dvh]">
        <NavRail onCollapse={() => setRailOpen(!railOpen)} />
        <main className="min-w-0 flex-1">
          <header className="flex h-[72px] items-center justify-between border-b border-[#293044] bg-[#171a2d]/95 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setRailOpen(!railOpen)} data-testid="button-mobile-menu" className="rounded-lg p-2 text-[#8e96b1] hover:bg-[#242941] md:hidden"><Menu className="h-5 w-5" /></button>
              <IconMark />
              <div className="min-w-0">
                <div className="flex items-center gap-2"><h1 className="truncate text-sm font-extrabold tracking-[-.02em] text-[#eff0d8] sm:text-base">TradeVastha</h1><span className="hidden rounded bg-[#242941] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#8e96b1] sm:inline">Terminal</span></div>
                <p className="hidden text-[10px] font-medium tracking-wide text-[#8e96b1] sm:block">Structure before story</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden items-center gap-2 rounded-full border border-[#293044] bg-[#1e2339] px-3 py-1.5 text-[10px] font-semibold text-[#aab0c3] sm:flex"><span className={`signal-pulse h-1.5 w-1.5 rounded-full ${liveMarket?.status === 'error' ? 'bg-[#ff7568]' : 'bg-[#d6ff45]'}`} /> {market === 'Indian Stocks' ? 'NSE session' : liveMarket?.status === 'error' ? 'Feed reconnecting' : 'Live feed'} <span className="text-[#59627e]">·</span> {market === 'Indian Stocks' ? '11:42 IST' : liveMarket?.updatedAt ?? 'connecting'}</div>
              <button data-testid="button-command-search" className="rounded-lg p-2 text-[#8e96b1] hover:bg-[#242941] hover:text-[#eff0d8]"><Search className="h-4 w-4" /></button>
              <button data-testid="button-notifications" className="relative rounded-lg p-2 text-[#8e96b1] hover:bg-[#242941] hover:text-[#eff0d8]"><Bell className="h-4 w-4" /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#ff7568]" /></button>
              <button data-testid="button-profile" className="hidden h-8 w-8 items-center justify-center rounded-full border border-[#48516d] bg-[#282e48] text-[10px] font-bold text-[#d6ff45] sm:flex">AK</button>
            </div>
          </header>

          {railOpen && <div className="border-b border-[#293044] bg-[#171a2d] px-4 py-3 md:hidden"><div className="flex gap-2 overflow-x-auto">{['Overview', 'Markets', 'Watchlist', 'Playbook', 'Alerts'].map((item, index) => <button key={item} data-testid={`button-mobile-nav-${item.toLowerCase()}`} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${index === 0 ? 'bg-[#d6ff45] text-[#171a2d]' : 'text-[#8e96b1]'}`}>{item}</button>)}</div></div>}

          <div className="mx-auto max-w-[1600px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
            <section className="room-in flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#8e96b1]"><span className="h-1.5 w-1.5 rounded-full bg-[#d6ff45]" /> Decision cockpit <span className="text-[#48516d]">/</span> Live scan</div>
                <h2 className="text-[clamp(1.65rem,3vw,2.7rem)] font-extrabold leading-none tracking-[-.055em] text-[#eff0d8]">Find the cleanest <span className="text-[#d6ff45]">imbalance.</span></h2>
                <p className="mt-3 max-w-xl text-xs leading-5 text-[#8e96b1]">{market === 'Indian Stocks' ? 'Multi-timeframe structure, liquidity and regime filters in one quiet surface. Only setups above the threshold make the room.' : 'Live public market feed paired with SMC structure, liquidity, and regime filters. Watch the order book move with the signal.'}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden text-[10px] font-medium text-[#69728c] sm:inline">Updated {lastRefresh}</span>
                <button onClick={refresh} data-testid="button-refresh-scan" className="group inline-flex items-center gap-2 rounded-lg border border-[#39415a] bg-[#1d2236] px-3 py-2 text-xs font-bold text-[#eff0d8] transition hover:border-[#d6ff45]/60 hover:text-[#d6ff45]"><RefreshCw className={`h-3.5 w-3.5 ${refreshTick ? 'transition-transform duration-500 group-active:rotate-180' : ''}`} /> Refresh scan</button>
                <button onClick={() => { setCleared(true); setActiveScan(''); }} data-testid="button-clear-scan" className="rounded-lg border border-[#39415a] p-2 text-[#8e96b1] transition hover:border-[#ff7568]/60 hover:text-[#ff8b80]"><X className="h-4 w-4" /></button>
              </div>
            </section>

            <section className="room-in room-in-1 mt-7 border-b border-[#293044]">
              <div className="flex items-end justify-between gap-4 overflow-x-auto">
                <div className="flex min-w-max gap-1">
                  {(['Indian Stocks', 'Crypto', 'Gold'] as Market[]).map((item) => (
                    <button onClick={() => selectMarket(item)} key={item} data-testid={`tab-market-${item.toLowerCase().replace(' ', '-')}`} className={`relative flex items-center gap-2 px-4 pb-3 pt-2 text-xs font-bold transition ${market === item ? 'text-[#d6ff45]' : 'text-[#8e96b1] hover:text-[#eff0d8]'}`}>
                      {item === 'Indian Stocks' ? <BarChart3 className="h-3.5 w-3.5" /> : item === 'Crypto' ? <Bitcoin className="h-3.5 w-3.5" /> : <Gem className="h-3.5 w-3.5" />}
                      {item}
                      {item !== 'Indian Stocks' && <span className="rounded bg-[#d6ff45]/10 px-1 py-0.5 text-[8px] font-extrabold uppercase tracking-[.12em] text-[#d6ff45]">Live</span>}
                      {market === item && <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-t-full bg-[#d6ff45]" />}
                    </button>
                  ))}
                </div>
                <span className="hidden pb-3 text-[10px] font-medium text-[#69728c] sm:block">{marketDescriptions[market]}</span>
              </div>
            </section>

            <section className="room-in room-in-2 flex flex-col justify-between gap-4 py-5 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#69728c]">Frame</span>
                <div className="flex rounded-lg bg-[#1b2034] p-1">
                  {(['5m', '15m', '1H', '4H'] as Timeframe[]).map((item) => <button onClick={() => setTimeframe(item)} key={item} data-testid={`button-timeframe-${item}`} className={`rounded-md px-3 py-1.5 text-[11px] font-bold transition ${timeframe === item ? 'bg-[#d6ff45] text-[#171a2d]' : 'text-[#8e96b1] hover:text-[#eff0d8]'}`}>{item}</button>)}
                </div>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-[#69728c]"><span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-[#d6ff45]" /> Score threshold <strong className="text-[#eff0d8]">≥ 65</strong></span><span className="h-3 w-px bg-[#39415a]" /><span className="flex items-center gap-1.5"><Target className="h-3.5 w-3.5 text-[#ff7568]" /> Min RR <strong className="text-[#eff0d8]">1 : 2</strong></span></div>
            </section>

            <section className="room-in room-in-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Scanned instruments', value: market === 'Indian Stocks' ? '15' : liveMarket ? 'Live' : '15', sub: market === 'Indian Stocks' ? 'across 3 markets' : liveMarket ? `${liveMarket.displaySymbol} feed` : 'connecting', icon: Activity, color: 'text-[#d6ff45]' },
                { label: 'Qualified setups', value: '07', sub: 'score ≥ 65', icon: Zap, color: 'text-[#ff7568]' },
                { label: 'Market pulse', value: pulse.move, sub: `${timeframe} weighted`, icon: pulse.bias === 'Bearish' ? TrendingDown : TrendingUp, color: pulse.bias === 'Bearish' ? 'text-[#ff7568]' : 'text-[#d6ff45]' },
                { label: 'Avg. confidence', value: `${pulse.score}/100`, sub: 'confluence score', icon: Gauge, color: 'text-[#8fe5f0]' },
              ].map(({ label, value, sub, icon: StatIcon, color }) => <div key={label} className="glass-line rounded-xl border border-[#293044] bg-[#171a2d] p-3.5 sm:p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[.12em] text-[#69728c]">{label}</span><StatIcon className={`h-4 w-4 ${color}`} /></div><div className="mt-2 flex items-end justify-between"><span className="mono text-xl font-medium tracking-[-.04em] text-[#eff0d8]">{value}</span><span className="text-[10px] text-[#69728c]">{sub}</span></div></div>)}
            </section>

            {liveMarket && <LiveTape liveMarket={liveMarket} />}

            <section className="room-in room-in-3 mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(330px,.85fr)]">
              <div className="rounded-xl border border-[#293044] bg-[#171a2d] p-4 sm:p-5">
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div><div className="flex items-center gap-2"><h3 className="text-lg font-extrabold tracking-[-.04em]">{selected?.symbol ?? selectedSymbol}</h3>{selected && <BiasChip bias={selected.bias} />}</div><p className="mt-1 text-[11px] text-[#69728c]">{selected?.name ?? 'Scan cleared'} <span className="px-1 text-[#48516d]">·</span> {market} <span className="px-1 text-[#48516d]">·</span> {timeframe}</p></div>
                  <div className="flex items-center gap-2">
                    <select value={selectedSymbol} onChange={(event) => selectScan(event.target.value)} data-testid="select-symbol" className="h-8 rounded-lg border border-[#39415a] bg-[#1d2236] px-2 text-[11px] font-bold text-[#eff0d8] outline-none focus:border-[#d6ff45]">{marketSymbols[market].map((symbol) => <option key={symbol}>{symbol}</option>)}</select>
                    <button data-testid="button-chart-settings" className="rounded-lg border border-[#39415a] p-2 text-[#8e96b1] hover:text-[#eff0d8]"><SlidersHorizontal className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                {cleared ? <div data-testid="empty-scan-state" className="terminal-grid flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#39415a] text-center"><div className="mb-3 rounded-full bg-[#242941] p-3 text-[#8e96b1]"><Crosshair className="h-5 w-5" /></div><p className="text-sm font-bold text-[#eff0d8]">Scan state cleared</p><p className="mt-1 max-w-[220px] text-[11px] leading-5 text-[#69728c]">Select an instrument below to bring its structure back into focus.</p></div> : <CandleChart bearish={selected?.bias === 'Bearish'} />}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#293044] pt-3 text-[10px] text-[#8e96b1]"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#d6ff45]" /> Bullish candle</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#ff7568]" /> Bearish candle</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm border border-[#d6ff45]" /> Order block</span><span className="ml-auto flex items-center gap-1.5 text-[#69728c]"><Activity className="h-3.5 w-3.5" /> EMA 20 / 50</span></div>
              </div>

              <div className="rounded-xl border border-[#293044] bg-[#171a2d] p-4 sm:p-5">
                <div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#69728c]">Active readout</p><h3 className="mt-1 text-lg font-extrabold tracking-[-.04em]">Confluence dossier</h3></div><button data-testid="button-dossier-help" className="rounded-full p-1 text-[#69728c] hover:text-[#eff0d8]"><CircleHelp className="h-4 w-4" /></button></div>
                {cleared || !selected ? <div className="flex min-h-[280px] items-center justify-center text-center text-xs text-[#69728c]">No active setup selected</div> : <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-lg border border-[#39415a] bg-[#1d2236] p-3"><div className={`flex h-10 w-10 items-center justify-center rounded-lg ${selected.bias === 'Bearish' ? 'bg-[#ff7568]/10 text-[#ff7568]' : 'bg-[#d6ff45]/10 text-[#d6ff45]'}`}>{selected.bias === 'Bearish' ? <TrendingDown className="h-5 w-5" /> : <TrendingUp className="h-5 w-5" />}</div><div className="flex-1"><div className="flex items-center justify-between"><span className="text-xs font-bold">{selected.bias} momentum</span><span className="mono text-xs font-medium text-[#d6ff45]">{selected.score}/100</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#30374e]"><div className={`h-full rounded-full ${selected.bias === 'Bearish' ? 'bg-[#ff7568]' : 'bg-[#d6ff45]'}`} style={{ width: `${selected.score}%` }} /></div></div></div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Entry', value: selected.entry, tone: 'text-[#eff0d8]', icon: Crosshair },
                      { label: 'Target', value: selected.target, tone: 'text-[#d6ff45]', icon: Target },
                      { label: 'Stop loss', value: selected.sl, tone: 'text-[#ff8b80]', icon: ShieldCheck },
                    ].map(({ label, value, tone, icon: LevelIcon }) => <div key={label} className="rounded-lg border border-[#293044] bg-[#1b2034] p-2.5"><div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[.1em] text-[#69728c]"><LevelIcon className="h-3 w-3" />{label}</div><p className={`mono mt-2 text-[11px] font-medium ${tone}`}>{value}</p></div>)}
                  </div>
                  <div className="grid grid-cols-2 gap-x-5 gap-y-3 border-t border-[#293044] pt-4">
                    <div><p className="text-[9px] uppercase tracking-[.1em] text-[#69728c]">Setup model</p><p className="mt-1 text-[11px] font-bold text-[#eff0d8]">{selected.setup}</p></div>
                    <div><p className="text-[9px] uppercase tracking-[.1em] text-[#69728c]">Risk / reward</p><p className="mono mt-1 text-[11px] font-medium text-[#d6ff45]">{selected.rr}</p></div>
                    <div><p className="text-[9px] uppercase tracking-[.1em] text-[#69728c]">Liquidity event</p><p className="mt-1 text-[11px] font-bold text-[#eff0d8]">{selected.sweep} sweep</p></div>
                    <div><p className="text-[9px] uppercase tracking-[.1em] text-[#69728c]">Regime filter</p><p className="mt-1 text-[11px] font-bold text-[#eff0d8]">{selected.regime}</p></div>
                  </div>
                </div>}
                <div className="mt-5 flex items-center gap-2 border-t border-[#293044] pt-4 text-[10px] text-[#69728c]"><Sparkles className="h-3.5 w-3.5 text-[#d6ff45]" /> SMC model checked 7 conditions <span className="ml-auto mono">{selected?.updated ?? '—'}</span></div>
              </div>
            </section>

            <section className="room-in room-in-3 mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(330px,.85fr)]">
              <div className="overflow-hidden rounded-xl border border-[#293044] bg-[#171a2d]">
                <div className="flex flex-col justify-between gap-3 border-b border-[#293044] px-4 py-4 sm:flex-row sm:items-center sm:px-5"><div><div className="flex items-center gap-2"><h3 className="text-sm font-extrabold tracking-[-.02em]">Qualified scans</h3><span className="rounded bg-[#d6ff45]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#d6ff45]">{scans.length} found</span></div><p className="mt-1 text-[10px] text-[#69728c]">Sorted by confluence score · click a row to inspect</p></div><button data-testid="button-filter-scans" className="inline-flex items-center gap-2 self-start rounded-lg border border-[#39415a] px-2.5 py-1.5 text-[10px] font-bold text-[#8e96b1] hover:text-[#eff0d8]"><SlidersHorizontal className="h-3 w-3" /> Filters <ChevronDown className="h-3 w-3" /></button></div>
                <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead className="bg-[#14182a] text-[9px] font-bold uppercase tracking-[.14em] text-[#69728c]"><tr><th className="px-5 py-3">Instrument</th><th className="px-3 py-3">Bias</th><th className="px-3 py-3">Score</th><th className="px-3 py-3">Setup</th><th className="px-3 py-3">Entry</th><th className="px-3 py-3">Target / SL</th><th className="px-3 py-3">RR</th><th className="px-5 py-3 text-right">More</th></tr></thead><tbody className="divide-y divide-[#293044]">{scans.map((scan) => <tr onClick={() => selectScan(scan.symbol)} key={scan.symbol} data-testid={`row-scan-${scan.symbol.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`} className={`scan-row cursor-pointer ${activeScan === scan.symbol && !cleared ? 'bg-[#242941]/70' : ''}`}><td className="px-5 py-3.5"><div className="flex items-center gap-3"><div className={`flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-extrabold ${scan.bias === 'Bearish' ? 'bg-[#ff7568]/10 text-[#ff8b80]' : 'bg-[#d6ff45]/10 text-[#d6ff45]'}`}>{scan.symbol.slice(0, 2)}</div><div><p className="text-xs font-bold text-[#eff0d8]">{scan.symbol}</p><p className="mt-0.5 text-[9px] text-[#69728c]">{scan.price} <span className={scan.change.startsWith('+') ? 'text-[#d6ff45]' : 'text-[#ff8b80]'}>{scan.change}</span></p></div></div></td><td className="px-3 py-3.5"><BiasChip bias={scan.bias} /></td><td className="px-3 py-3.5"><div className="flex items-center gap-2"><span className="mono text-xs font-medium text-[#eff0d8]">{scan.score}</span><div className="h-1 w-10 rounded-full bg-[#30374e]"><div className={`h-full rounded-full ${scan.bias === 'Bearish' ? 'bg-[#ff7568]' : 'bg-[#d6ff45]'}`} style={{ width: `${scan.score}%` }} /></div></div></td><td className="px-3 py-3.5"><span className="text-[10px] font-semibold text-[#aab0c3]">{scan.setup}</span></td><td className="mono px-3 py-3.5 text-[10px] text-[#eff0d8]">{scan.entry}</td><td className="px-3 py-3.5"><span className="mono text-[10px] text-[#d6ff45]">{scan.target}</span><span className="px-1 text-[#48516d]">/</span><span className="mono text-[10px] text-[#ff8b80]">{scan.sl}</span></td><td className="mono px-3 py-3.5 text-[10px] text-[#d6ff45]">{scan.rr}</td><td className="px-5 py-3.5 text-right"><button onClick={(event) => { event.stopPropagation(); selectScan(scan.symbol); }} data-testid={`button-more-${scan.symbol.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`} className="rounded p-1 text-[#69728c] hover:bg-[#30374e] hover:text-[#eff0d8]"><MoreHorizontal className="h-4 w-4" /></button></td></tr>)}</tbody></table></div>
              </div>

              <div className="rounded-xl border border-[#293044] bg-[#171a2d] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#69728c]">Model telemetry</p><h3 className="mt-1 text-sm font-extrabold">Signal conditions</h3></div><button data-testid="button-telemetry-options" className="text-[#69728c] hover:text-[#eff0d8]"><MoreHorizontal className="h-4 w-4" /></button></div>
                <div className="space-y-3">
                  {[
                    { label: 'HTF structure', detail: 'Aligned · BOS confirmed', value: '92%', color: '#d6ff45' },
                    { label: 'Liquidity sweep', detail: `${selected?.sweep ?? 'Sell-side'} liquidity taken`, value: '84%', color: '#8fe5f0' },
                    { label: 'Fib location', detail: 'Discount / 0.618 retrace', value: '78%', color: '#d6a6ff' },
                    { label: 'EMA + ADX regime', detail: selected?.regime ?? 'Trend filter', value: '76%', color: '#ffb86b' },
                    { label: 'RSI confirmation', detail: 'Momentum has room', value: '71%', color: '#ff7568' },
                  ].map(({ label, detail, value, color }) => <div key={label}><div className="mb-1.5 flex items-center justify-between"><div><span className="text-[11px] font-bold text-[#eff0d8]">{label}</span><span className="ml-2 text-[9px] text-[#69728c]">{detail}</span></div><span className="mono text-[10px]" style={{ color }}>{value}</span></div><div className="h-1 overflow-hidden rounded-full bg-[#30374e]"><div className="h-full rounded-full" style={{ width: value, backgroundColor: color }} /></div></div>)}
                </div>
                <div className="mt-5 flex items-center justify-between rounded-lg border border-[#39415a] bg-[#1d2236] px-3 py-2.5"><span className="flex items-center gap-2 text-[10px] font-bold text-[#aab0c3]"><ShieldCheck className="h-3.5 w-3.5 text-[#d6ff45]" /> Model integrity</span><span className="flex items-center gap-1.5 text-[10px] font-bold text-[#d6ff45]"><span className="h-1.5 w-1.5 rounded-full bg-[#d6ff45]" /> Nominal</span></div>
              </div>
            </section>
          </div>
          <footer className="flex flex-col justify-between gap-2 border-t border-[#293044] px-4 py-4 text-[10px] text-[#69728c] sm:flex-row sm:px-8"><span className="flex items-center gap-2"><Crown className="h-3.5 w-3.5 text-[#d6ff45]" /> TradeVastha <span className="text-[#48516d]">·</span> Market signal terminal</span><span>Signals are context, not calls. Manage risk first.</span></footer>
        </main>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AppHome} />
      <Route component={NotFound} />
    </Switch>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <RoutedErrorBoundary><Router /></RoutedErrorBoundary>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;