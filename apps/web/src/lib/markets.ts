import { prisma } from "./db";
import type { Market, MarketCategory } from "@marketpulse/shared";

export function toMarket(m: {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  status: string;
  closeTime: Date;
  resolution: string | null;
  yesPrice: number;
  volume: number;
  liquidity: number;
  imageUrl: string | null;
}): Market {
  return {
    id: m.id,
    slug: m.slug,
    title: m.title,
    description: m.description,
    category: m.category as MarketCategory,
    status: m.status as Market["status"],
    closeTime: m.closeTime.toISOString(),
    resolution: m.resolution as Market["resolution"],
    yesPrice: m.yesPrice,
    volume: m.volume,
    liquidity: m.liquidity,
    imageUrl: m.imageUrl ?? undefined,
  };
}

export async function getMarkets(category?: string) {
  const markets = await prisma.market.findMany({
    where: category ? { category } : undefined,
    orderBy: { volume: "desc" },
  });
  return markets.map(toMarket);
}

export async function getMarketBySlug(slug: string) {
  const market = await prisma.market.findUnique({ where: { slug } });
  return market ? toMarket(market) : null;
}

export async function getUserPortfolio(userId: string) {
  const [user, positions] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.position.findMany({
      where: { userId },
      include: { market: true },
    }),
  ]);

  if (!user) return null;

  let portfolioValue = 0;
  let totalPnl = 0;

  const mappedPositions = positions
    .filter((p) => p.yesShares > 0 || p.noShares > 0)
    .map((p) => {
      const yesValue = p.yesShares * p.market.yesPrice;
      const noValue = p.noShares * (100 - p.market.yesPrice);
      const currentValue = yesValue + noValue;
      const costBasis =
        p.yesShares * p.avgYesCost + p.noShares * p.avgNoCost;
      const pnl = currentValue - costBasis;

      portfolioValue += currentValue;
      totalPnl += pnl;

      return {
        marketId: p.marketId,
        marketTitle: p.market.title,
        yesShares: p.yesShares,
        noShares: p.noShares,
        avgYesCost: p.avgYesCost,
        avgNoCost: p.avgNoCost,
        currentValue,
        pnl,
      };
    });

  return {
    balance: user.balanceCents,
    portfolioValue,
    totalPnl,
    positions: mappedPositions,
  };
}
