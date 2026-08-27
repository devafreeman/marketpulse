import { NextResponse } from "next/server";
import { getMarketBySlug } from "@/lib/markets";
import { getOrderBook } from "@/lib/matching";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const market = await getMarketBySlug(slug);
  if (!market) {
    return NextResponse.json({ error: "Market not found" }, { status: 404 });
  }
  const orderBook = await getOrderBook(market.id);
  return NextResponse.json({ market, orderBook });
}
