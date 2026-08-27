"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCents } from "@marketpulse/shared";
import { CreditCard, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

export default function WalletPage() {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState(50);
  const [message, setMessage] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  const refresh = () => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setLoggedIn(true);
          setBalance(d.user.balanceCents);
        }
      });
  };

  useEffect(refresh, []);

  const deposit = async () => {
    setMessage("");
    const res = await fetch("/api/wallet/deposit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountCents: amount * 100 }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Deposit failed");
      return;
    }
    if (data.url) {
      window.location.href = data.url;
    } else {
      setMessage(`Deposited ${formatCents(data.amountCents)} (demo mode)`);
      refresh();
    }
  };

  const withdraw = async () => {
    setMessage("");
    const res = await fetch("/api/wallet/withdraw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountCents: amount * 100 }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error ?? "Withdrawal failed");
      return;
    }
    setMessage(`Withdrew ${formatCents(amount * 100)}`);
    refresh();
  };

  if (!loggedIn) {
    return (
      <div className="text-center">
        <p className="mb-4 text-gray-400">Log in to manage your wallet</p>
        <Link href="/login" className="btn-primary">
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-8 text-3xl font-bold">Wallet</h1>

      <div className="card mb-8 text-center">
        <p className="mb-1 text-sm text-gray-500">Available balance</p>
        <p className="text-4xl font-bold font-mono text-brand-400">
          {formatCents(balance)}
        </p>
      </div>

      <div className="card mb-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm text-gray-400">Amount (USD)</label>
          <input
            type="number"
            min={5}
            value={amount}
            onChange={(e) => setAmount(parseInt(e.target.value, 10) || 5)}
            className="input font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={deposit} className="btn-primary flex items-center justify-center gap-2">
            <ArrowDownToLine className="h-4 w-4" />
            Deposit
          </button>
          <button onClick={withdraw} className="btn-secondary flex items-center justify-center gap-2">
            <ArrowUpFromLine className="h-4 w-4" />
            Withdraw
          </button>
        </div>

        {message && (
          <p className="text-center text-sm text-brand-400">{message}</p>
        )}
      </div>

      <div className="card flex items-start gap-3 text-sm text-gray-400">
        <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
        <div>
          <p className="font-medium text-gray-300">Stripe integration</p>
          <p>
            Add your Stripe keys to <code className="text-brand-400">.env.local</code> for
            real card deposits. Stripe Connect handles user withdrawals.
          </p>
        </div>
      </div>
    </div>
  );
}
