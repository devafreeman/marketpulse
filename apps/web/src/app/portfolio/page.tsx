"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCents } from "@marketpulse/shared";
import type { UserPortfolio } from "@marketpulse/shared";
import { TrendingDown, TrendingUp } from "lucide-react";
import clsx from "clsx";

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/portfolio")
      .then((r) => r.json())
      .then((d) => {
        setPortfolio(d.portfolio);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500">Loading portfolio...</p>;
  }

  if (!portfolio) {
    return (
      <div className="text-center">
        <p className="mb-4 text-gray-400">Log in to view your portfolio</p>
        <Link href="/login" className="btn-primary">
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Portfolio</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-gray-500">Cash balance</p>
          <p className="text-2xl font-bold font-mono text-brand-400">
            {formatCents(portfolio.balance)}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Positions value</p>
          <p className="text-2xl font-bold font-mono">
            {formatCents(portfolio.portfolioValue)}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Total P&L</p>
          <p
            className={clsx(
              "flex items-center gap-1 text-2xl font-bold font-mono",
              portfolio.totalPnl >= 0 ? "text-brand-400" : "text-red-400"
            )}
          >
            {portfolio.totalPnl >= 0 ? (
              <TrendingUp className="h-5 w-5" />
            ) : (
              <TrendingDown className="h-5 w-5" />
            )}
            {formatCents(Math.abs(portfolio.totalPnl))}
          </p>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold">Open positions</h2>
      {portfolio.positions.length === 0 ? (
        <div className="card text-center text-gray-500">
          No open positions.{" "}
          <Link href="/" className="text-brand-400 hover:underline">
            Browse markets
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {portfolio.positions.map((p) => (
            <div key={p.marketId} className="card flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{p.marketTitle}</p>
                <p className="text-sm text-gray-500">
                  {p.yesShares > 0 && `${p.yesShares} Yes @ ${p.avgYesCost}¢ `}
                  {p.noShares > 0 && `${p.noShares} No @ ${p.avgNoCost}¢`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono font-semibold">{formatCents(p.currentValue)}</p>
                <p className={clsx("text-sm font-mono", p.pnl >= 0 ? "text-brand-400" : "text-red-400")}>
                  {p.pnl >= 0 ? "+" : "-"}{formatCents(Math.abs(p.pnl))}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
