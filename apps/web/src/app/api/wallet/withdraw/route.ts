import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

const withdrawSchema = z.object({
  amountCents: z.number().int().min(500),
});

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = withdrawSchema.parse(await req.json());
    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    if (!dbUser || dbUser.balanceCents < body.amountCents) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    if (dbUser.stripeConnectId && process.env.STRIPE_SECRET_KEY?.startsWith("sk_")) {
      return NextResponse.json({
        error: "Connect Stripe account for withdrawals",
        needsConnect: true,
      }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { balanceCents: { decrement: body.amountCents } },
      }),
      prisma.transaction.create({
        data: {
          userId: user.id,
          type: "withdrawal",
          amountCents: -body.amountCents,
          description: "Demo withdrawal (configure Stripe Connect for real payouts)",
        },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Withdrawal failed" }, { status: 500 });
  }
}
