import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { placeOrder } from "@/lib/matching";
import { prisma } from "@/lib/db";

const orderSchema = z.object({
  side: z.enum(["yes", "no"]),
  type: z.enum(["buy", "sell"]),
  priceCents: z.number().int().min(1).max(99),
  quantity: z.number().int().min(1).max(10000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await params;
    const market = await prisma.market.findUnique({ where: { slug } });
    if (!market) {
      return NextResponse.json({ error: "Market not found" }, { status: 404 });
    }

    const body = orderSchema.parse(await req.json());
    const result = await placeOrder({
      userId: user.id,
      marketId: market.id,
      ...body,
    });

    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 });
    }
    if (e instanceof Error) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Order failed" }, { status: 500 });
  }
}
