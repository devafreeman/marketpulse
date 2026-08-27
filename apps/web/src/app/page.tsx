import { getMarkets } from "@/lib/markets";
import { MarketCard } from "@/components/MarketCard";
import { TrendingUp, Shield, Zap, DollarSign } from "lucide-react";
import Link from "next/link";

const categories = [
  { id: "all", label: "All" },
  { id: "politics", label: "Politics" },
  { id: "economics", label: "Economics" },
  { id: "sports", label: "Sports" },
  { id: "crypto", label: "Crypto" },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const markets = await getMarkets(
    category && category !== "all" ? category : undefined
  );

  return (
    <div>
      <section className="mb-12 text-center">
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Trade on what happens next
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-400">
          Buy and sell contracts on real-world events. Politics, economics, sports —
          turn your predictions into profit on MarketPulse.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/register" className="btn-primary">
            Start trading — $100 bonus
          </Link>
          <Link href="/portfolio" className="btn-secondary">
            View portfolio
          </Link>
        </div>
      </section>

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: TrendingUp, title: "Live markets", desc: "Real-time prices & order books" },
          { icon: Shield, title: "Secure wallet", desc: "Stripe-powered deposits" },
          { icon: Zap, title: "Instant matching", desc: "CLOB engine like Kalshi" },
          { icon: DollarSign, title: "Earn fees", desc: "2% platform fee on every trade" },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card flex items-start gap-3">
            <div className="rounded-lg bg-brand-500/10 p-2">
              <Icon className="h-5 w-5 text-brand-400" />
            </div>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={c.id === "all" ? "/" : `/?category=${c.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              (category ?? "all") === c.id
                ? "bg-brand-500 text-white"
                : "bg-surface-raised text-gray-400 hover:text-gray-200"
            }`}
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {markets.map((m) => (
          <MarketCard key={m.id} market={m} />
        ))}
      </div>

      {markets.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          No markets yet. Run <code className="text-brand-400">npm run db:seed</code> to populate.
        </p>
      )}
    </div>
  );
}
