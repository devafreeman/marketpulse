import Link from "next/link";
import type { Market } from "@marketpulse/shared";
import { impliedProbability } from "@marketpulse/shared";
import { ArrowUpRight, Clock } from "lucide-react";
import clsx from "clsx";

const categoryColors: Record<string, string> = {
  politics: "bg-blue-500/20 text-blue-400",
  economics: "bg-amber-500/20 text-amber-400",
  sports: "bg-green-500/20 text-green-400",
  crypto: "bg-purple-500/20 text-purple-400",
  science: "bg-cyan-500/20 text-cyan-400",
  culture: "bg-pink-500/20 text-pink-400",
};

export function MarketCard({ market }: { market: Market }) {
  const prob = impliedProbability(market.yesPrice);
  const closeDate = new Date(market.closeTime).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <Link href={`/markets/${market.slug}`} className="group block">
      <article className="card h-full transition hover:border-brand-500/40 hover:shadow-lg hover:shadow-brand-500/5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <span
            className={clsx(
              "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
              categoryColors[market.category] ?? "bg-gray-500/20 text-gray-400"
            )}
          >
            {market.category}
          </span>
          <ArrowUpRight className="h-4 w-4 text-gray-600 transition group-hover:text-brand-400" />
        </div>

        <h3 className="mb-4 line-clamp-2 text-base font-semibold leading-snug text-gray-100 group-hover:text-white">
          {market.title}
        </h3>

        <div className="mb-4">
          <div className="mb-1.5 flex justify-between text-xs text-gray-500">
            <span>Yes {prob}%</span>
            <span>No {100 - prob}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all"
              style={{ width: `${prob}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Closes {closeDate}
          </span>
          <span>{market.volume.toLocaleString()} contracts</span>
        </div>
      </article>
    </Link>
  );
}

export function ProbabilityBadge({ yesPrice }: { yesPrice: number }) {
  return (
    <div className="inline-flex items-baseline gap-1">
      <span className="text-3xl font-bold text-brand-400">{yesPrice}¢</span>
      <span className="text-sm text-gray-500">/ {impliedProbability(yesPrice)}% Yes</span>
    </div>
  );
}
