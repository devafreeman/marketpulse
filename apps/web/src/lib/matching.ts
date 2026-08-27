import { PLATFORM_FEE_BPS, MAX_PRICE_CENTS, MIN_ORDER_CENTS } from "@marketpulse/shared";
import { prisma } from "./db";

interface MatchResult {
  trades: Array<{
    buyOrderId: string;
    sellOrderId: string;
    priceCents: number;
    quantity: number;
    feeCents: number;
  }>;
  filledQty: number;
}

function calcFee(amountCents: number): number {
  const bps = parseInt(process.env.PLATFORM_FEE_BPS ?? String(PLATFORM_FEE_BPS), 10);
  return Math.ceil((amountCents * bps) / 10000);
}

export async function placeOrder(params: {
  userId: string;
  marketId: string;
  side: "yes" | "no";
  type: "buy" | "sell";
  priceCents: number;
  quantity: number;
}) {
  const { userId, marketId, side, type, priceCents, quantity } = params;

  if (priceCents < MIN_ORDER_CENTS || priceCents > MAX_PRICE_CENTS) {
    throw new Error(`Price must be between ${MIN_ORDER_CENTS}¢ and ${MAX_PRICE_CENTS}¢`);
  }
  if (quantity < 1) throw new Error("Quantity must be at least 1");

  const market = await prisma.market.findUnique({ where: { id: marketId } });
  if (!market || market.status !== "open") {
    throw new Error("Market is not open for trading");
  }

  const costCents = priceCents * quantity;

  if (type === "buy") {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.balanceCents < costCents) {
      throw new Error("Insufficient balance");
    }
  }

  if (type === "sell") {
    const position = await prisma.position.findUnique({
      where: { userId_marketId: { userId, marketId } },
    });
    const shares = side === "yes" ? position?.yesShares ?? 0 : position?.noShares ?? 0;
    if (shares < quantity) {
      throw new Error("Insufficient shares to sell");
    }
  }

  const order = await prisma.order.create({
    data: {
      userId,
      marketId,
      side,
      type,
      priceCents,
      quantity,
      status: "open",
    },
  });

  const matchResult = await matchOrder(order.id);

  return { order, ...matchResult };
}

async function matchOrder(orderId: string): Promise<MatchResult> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status === "filled" || order.status === "cancelled") {
    return { trades: [], filledQty: 0 };
  }

  const oppositeType = order.type === "buy" ? "sell" : "buy";
  let remaining = order.quantity - order.filledQty;
  const trades: MatchResult["trades"] = [];
  let totalFilled = 0;

  while (remaining > 0) {
    const counterparty = await prisma.order.findFirst({
      where: {
        marketId: order.marketId,
        side: order.side,
        type: oppositeType,
        status: { in: ["open", "partial"] },
        id: { not: order.id },
        ...(order.type === "buy"
          ? { priceCents: { lte: order.priceCents } }
          : { priceCents: { gte: order.priceCents } }),
      },
      orderBy: order.type === "buy" ? { priceCents: "asc" } : { priceCents: "desc" },
    });

    if (!counterparty) break;

    const counterRemaining = counterparty.quantity - counterparty.filledQty;
    const fillQty = Math.min(remaining, counterRemaining);
    const tradePrice = counterparty.priceCents;
    const tradeAmount = tradePrice * fillQty;
    const feeCents = calcFee(tradeAmount);

    const buyOrderId = order.type === "buy" ? order.id : counterparty.id;
    const sellOrderId = order.type === "sell" ? order.id : counterparty.id;

    await prisma.$transaction(async (tx) => {
      await tx.trade.create({
        data: {
          marketId: order.marketId,
          buyOrderId,
          sellOrderId,
          side: order.side,
          priceCents: tradePrice,
          quantity: fillQty,
          feeCents,
        },
      });

      await tx.platformRevenue.create({
        data: { amountCents: feeCents, source: "trade_fee", tradeId: buyOrderId },
      });

      const buyerId =
        order.type === "buy" ? order.userId : counterparty.userId;
      const sellerId =
        order.type === "sell" ? order.userId : counterparty.userId;

      const buyerCost = tradePrice * fillQty;
      const sellerProceeds = tradePrice * fillQty - feeCents;

      await tx.user.update({
        where: { id: buyerId },
        data: { balanceCents: { decrement: buyerCost } },
      });

      await tx.user.update({
        where: { id: sellerId },
        data: { balanceCents: { increment: sellerProceeds } },
      });

      const side: "yes" | "no" = order.side === "no" ? "no" : "yes";
      await updatePosition(tx, buyerId, order.marketId, side, fillQty, tradePrice, "buy");
      await updatePosition(tx, sellerId, order.marketId, side, fillQty, tradePrice, "sell");

      const newOrderFilled = order.filledQty + fillQty;
      const newCounterFilled = counterparty.filledQty + fillQty;

      await tx.order.update({
        where: { id: order.id },
        data: {
          filledQty: newOrderFilled,
          status:
            newOrderFilled >= order.quantity
              ? "filled"
              : newOrderFilled > 0
                ? "partial"
                : "open",
        },
      });

      await tx.order.update({
        where: { id: counterparty.id },
        data: {
          filledQty: newCounterFilled,
          status:
            newCounterFilled >= counterparty.quantity
              ? "filled"
              : newCounterFilled > 0
                ? "partial"
                : "open",
        },
      });

      await tx.market.update({
        where: { id: order.marketId },
        data: {
          volume: { increment: fillQty },
          yesPrice: order.side === "yes" ? tradePrice : 100 - tradePrice,
        },
      });
    });

    trades.push({ buyOrderId, sellOrderId, priceCents: tradePrice, quantity: fillQty, feeCents });
    totalFilled += fillQty;
    remaining -= fillQty;

    // Refresh order state
    const refreshed = await prisma.order.findUnique({ where: { id: orderId } });
    if (!refreshed) break;
    if (refreshed.filledQty >= refreshed.quantity) break;
  }

  return { trades, filledQty: totalFilled };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function updatePosition(
  tx: any,
  userId: string,
  marketId: string,
  side: "yes" | "no",
  qty: number,
  priceCents: number,
  action: "buy" | "sell"
) {
  const existing = await tx.position.findUnique({
    where: { userId_marketId: { userId, marketId } },
  });

  if (!existing) {
    if (action === "sell") throw new Error("Cannot sell without position");
    await tx.position.create({
      data: {
        userId,
        marketId,
        yesShares: side === "yes" ? qty : 0,
        noShares: side === "no" ? qty : 0,
        avgYesCost: side === "yes" ? priceCents : 0,
        avgNoCost: side === "no" ? priceCents : 0,
      },
    });
    return;
  }

  if (side === "yes") {
    if (action === "buy") {
      const totalShares = existing.yesShares + qty;
      const avgCost = Math.round(
        (existing.avgYesCost * existing.yesShares + priceCents * qty) / totalShares
      );
      await tx.position.update({
        where: { id: existing.id },
        data: { yesShares: totalShares, avgYesCost: avgCost },
      });
    } else {
      await tx.position.update({
        where: { id: existing.id },
        data: { yesShares: existing.yesShares - qty },
      });
    }
  } else {
    if (action === "buy") {
      const totalShares = existing.noShares + qty;
      const avgCost = Math.round(
        (existing.avgNoCost * existing.noShares + priceCents * qty) / totalShares
      );
      await tx.position.update({
        where: { id: existing.id },
        data: { noShares: totalShares, avgNoCost: avgCost },
      });
    } else {
      await tx.position.update({
        where: { id: existing.id },
        data: { noShares: existing.noShares - qty },
      });
    }
  }
}

export async function getOrderBook(marketId: string) {
  const orders = await prisma.order.findMany({
    where: {
      marketId,
      status: { in: ["open", "partial"] },
    },
  });

  const aggregate = (side: string, type: string) => {
    const filtered = orders.filter((o) => o.side === side && o.type === type);
    const byPrice = new Map<number, number>();
    for (const o of filtered) {
      const remaining = o.quantity - o.filledQty;
      byPrice.set(o.priceCents, (byPrice.get(o.priceCents) ?? 0) + remaining);
    }
    return Array.from(byPrice.entries())
      .map(([price, quantity]) => ({ price, quantity }))
      .sort((a, b) => (type === "buy" ? b.price - a.price : a.price - b.price));
  };

  return {
    yesBids: aggregate("yes", "buy"),
    yesAsks: aggregate("yes", "sell"),
    noBids: aggregate("no", "buy"),
    noAsks: aggregate("no", "sell"),
  };
}

export async function getPlatformStats() {
  const [revenue, users, volume] = await Promise.all([
    prisma.platformRevenue.aggregate({ _sum: { amountCents: true } }),
    prisma.user.count(),
    prisma.market.aggregate({ _sum: { volume: true } }),
  ]);

  return {
    totalRevenueCents: revenue._sum.amountCents ?? 0,
    userCount: users,
    totalVolume: volume._sum.volume ?? 0,
  };
}
