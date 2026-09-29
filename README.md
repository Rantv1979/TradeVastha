# TradeVastha

TradeVastha is a colourful market signal terminal for Indian Stocks, Crypto, and Gold. It includes 5m, 15m, 1H, and 4H views, SMC-style directional signals, Entry/Target/SL/RR readouts, and live BTC/USDT plus PAXG/USDT order-book data.

## Run locally

Requirements: Node.js 20+ and pnpm.

    pnpm install
    PORT=22255 BASE_PATH=/ pnpm --filter @workspace/smc-market-scanner run dev

Open http://localhost:22255. Crypto and Gold use public Binance spot endpoints; Indian stock fixtures remain simulated until an NSE provider is selected.
