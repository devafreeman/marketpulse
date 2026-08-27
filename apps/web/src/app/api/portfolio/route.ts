import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUserPortfolio } from "@/lib/markets";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const portfolio = await getUserPortfolio(user.id);
  return NextResponse.json({ portfolio, user });
}
