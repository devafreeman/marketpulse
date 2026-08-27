import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createDepositSession } from "@/lib/stripe";

const depositSchema = z.object({
  amountCents: z.number().int().min(500).max(1000000),
});

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = depositSchema.parse(await req.json());

    if (!process.env.STRIPE_SECRET_KEY?.startsWith("sk_")) {
      // Demo mode: instant deposit without Stripe
      await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { balanceCents: { increment: body.amountCents } },
        }),
        prisma.transaction.create({
          data: {
            userId: user.id,
            type: "deposit",
            amountCents: body.amountCents,
            description: "Demo deposit (configure Stripe for real payments)",
          },
        }),
      ]);
      return NextResponse.json({ demo: true, amountCents: body.amountCents });
    }

    const session = await createDepositSession(
      user.id,
      user.email,
      body.amountCents
    );
    return NextResponse.json({ url: session.url });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Deposit failed" }, { status: 500 });
  }
}
