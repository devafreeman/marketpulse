import { NextResponse } from "next/server";
import { getMarkets } from "@/lib/markets";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") ?? undefined;
  const markets = await getMarkets(category);
  return NextResponse.json({ markets });
}
