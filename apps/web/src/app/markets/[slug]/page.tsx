"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Market, OrderBook } from "@marketpulse/shared";
import { ProbabilityBadge } from "@/components/MarketCard";
import { TradePanel, OrderBookPanel } from "@/components/TradePanel";
import { Clock, BarChart3 } from "lucide-react";

export default function MarketPage() {
  const { slug } = useParams<{ slug: string }>();
  const [market, setMarket] = useState<Market | null>(null);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);

  const load = () => {
    fetch(`/api/markets/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        setMarket(d.market);
        setOrderBook(d.orderBook);
      });
  };

  useEffect(load, [slug]);

  if (!market) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-gray-500">
        Loading market...
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-2">
          <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-400">
            {market.category}
          </span>
        </div>
        <h1 className="mb-4 text-3xl font-bold">{market.title}</h1>
        <p className="mb-6 text-gray-400">{market.description}</p>

        <div className="mb-8 flex flex-wrap items-center gap-6">
          <ProbabilityBadge yesPrice={market.yesPrice} />
          <div className="flex gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Closes {new Date(market.closeTime).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <BarChart3 className="h-4 w-4" />
              {market.volume.toLocaleString()} vol
            </span>
          </div>
        </div>

        {orderBook && <OrderBookPanel book={orderBook} />}
      </div>

      <div>
        <TradePanel
          slug={slug}
          yesPrice={market.yesPrice}
          onTrade={load}
        />
      </div>
    </div>
  );
}
