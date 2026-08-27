# MarketPulse

A Kalshi-style prediction market platform — trade YES/NO contracts on real-world events.

## Stack

- **Web**: Next.js 15, Tailwind CSS, Prisma + SQLite
- **Mobile**: Expo (React Native)
- **Payments**: Stripe Connect (deposits, withdrawals, platform fees)

## Legal notice

Real-money prediction markets are regulated (e.g. CFTC in the US). You are responsible for obtaining licenses before accepting real funds from users.

## Quick start

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Mobile

```bash
npm run dev:mobile
```

Scan the QR code with Expo Go.

## Monetization

- **Platform fee**: 2% on each trade (configurable via `PLATFORM_FEE_BPS`)
- **Spread**: Built into order matching
- **Stripe**: Connect for user deposits/withdrawals
