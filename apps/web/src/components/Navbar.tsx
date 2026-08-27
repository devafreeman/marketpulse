"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, TrendingUp, Wallet, User, LogOut } from "lucide-react";
import { formatCents } from "@marketpulse/shared";
import clsx from "clsx";

interface UserData {
  id: string;
  email: string;
  name: string;
  balanceCents: number;
}

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user));
  }, [pathname]);

  const logout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    window.location.href = "/";
  };

  const links = [
    { href: "/", label: "Markets", icon: TrendingUp },
    { href: "/portfolio", label: "Portfolio", icon: Activity },
    { href: "/wallet", label: "Wallet", icon: Wallet },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-surface-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Market<span className="text-brand-400">Pulse</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname === href
                  ? "bg-brand-500/10 text-brand-400"
                  : "text-gray-400 hover:text-gray-200"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden rounded-lg bg-surface-raised px-3 py-1.5 text-sm font-mono text-brand-400 sm:block">
                {formatCents(user.balanceCents)}
              </span>
              <span className="hidden text-sm text-gray-400 sm:block">{user.name}</span>
              <button
                onClick={logout}
                className="rounded-lg p-2 text-gray-400 hover:bg-surface-raised hover:text-gray-200"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary text-sm">
                Log in
              </Link>
              <Link href="/register" className="btn-primary text-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
