"use client";

import { useState } from "react";
import type { OrderBook } from "@marketpulse/shared";
import clsx from "clsx";

interface TradePanelProps {
  slug: string;
  yesPrice: number;
  onTrade?: () => void;
}

export function TradePanel({ slug, yesPrice, onTrade }: TradePanelProps) {
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [type, setType] = useState<"buy" | "sell">("buy");
  const [priceCents, setPriceCents] = useState(yesPrice);
  const [quantity, setQuantity] = useState(10);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const effectivePrice = side === "yes" ? priceCents : 100 - priceCents;
  const totalCost = (effectivePrice * quantity) / 100;

  const submit = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/markets/${slug}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ side, type, priceCents: effectivePrice, quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Order failed");
      setMessage(
        data.filledQty > 0
          ? `Filled ${data.filledQty} contracts`
          : "Order placed on book"
      );
      onTrade?.();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Order failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="mb-4 text-lg font-semibold">Place Order</h2>

      <div className="mb-4 grid grid-cols-2 gap-2">
        {(["yes", "no"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSide(s)}
            className={clsx(
              "rounded-lg py-2.5 text-sm font-semibold uppercase transition",
              side === s
                ? s === "yes"
                  ? "bg-brand-500 text-white"
                  : "bg-red-500 text-white"
                : "bg-surface text-gray-400 hover:text-gray-200"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        {(["buy", "sell"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={clsx(
              "rounded-lg py-2 text-sm font-medium capitalize transition",
              type === t
                ? "border border-brand-500/50 bg-brand-500/10 text-brand-400"
                : "border border-surface-border text-gray-400"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mb-4 space-y-3">
        <div>
          <label className="mb-1 block text-xs text-gray-500">Price (¢)</label>
          <input
            type="number"
            min={1}
            max={99}
            value={effectivePrice}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              if (!isNaN(v)) setPriceCents(side === "yes" ? v : 100 - v);
            }}
            className="input font-mono"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-gray-500">Contracts</label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
            className="input font-mono"
          />
        </div>
      </div>

      <div className="mb-4 flex justify-between rounded-lg bg-surface px-3 py-2 text-sm">
        <span className="text-gray-500">Est. {type === "buy" ? "cost" : "proceeds"}</span>
        <span className="font-mono font-semibold">${totalCost.toFixed(2)}</span>
      </div>

      <button
        onClick={submit}
        disabled={loading}
        className={clsx(
          "w-full rounded-lg py-3 font-semibold transition disabled:opacity-50",
          side === "yes" ? "bg-brand-500 hover:bg-brand-400" : "bg-red-500 hover:bg-red-400"
        )}
      >
        {loading ? "Submitting..." : `${type.toUpperCase()} ${side.toUpperCase()}`}
      </button>

      {message && (
        <p className={clsx("mt-3 text-center text-sm", message.includes("fail") || message.includes("Insufficient") || message.includes("Unauthorized") ? "text-red-400" : "text-brand-400")}>
          {message}
        </p>
      )}
    </div>
  );
}

export function OrderBookPanel({ book }: { book: OrderBook }) {
  const Row = ({
    levels,
    color,
  }: {
    levels: { price: number; quantity: number }[];
    color: "green" | "red";
  }) => (
    <div className="space-y-0.5">
      {levels.slice(0, 5).map((l) => (
        <div key={l.price} className="flex justify-between font-mono text-xs">
          <span className={color === "green" ? "text-brand-400" : "text-red-400"}>
            {l.price}¢
          </span>
          <span className="text-gray-500">{l.quantity}</span>
        </div>
      ))}
      {levels.length === 0 && (
        <p className="text-xs text-gray-600">No orders</p>
      )}
    </div>
  );

  return (
    <div className="card">
      <h2 className="mb-4 text-lg font-semibold">Order Book</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-2 text-xs font-medium uppercase text-gray-500">Yes Bids</p>
          <Row levels={book.yesBids} color="green" />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium uppercase text-gray-500">Yes Asks</p>
          <Row levels={book.yesAsks} color="red" />
        </div>
      </div>
    </div>
  );
}
