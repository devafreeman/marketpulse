import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

export async function createDepositSession(
  userId: string,
  email: string,
  amountCents: number
) {
  if (!stripe) throw new Error("Stripe is not configured");

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: "MarketPulse Account Deposit" },
          unit_amount: amountCents,
        },
        quantity: 1,
      },
    ],
    metadata: { userId, type: "deposit" },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/wallet?success=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/wallet?cancelled=1`,
  });

  return session;
}

export async function createConnectAccount(email: string) {
  if (!stripe) throw new Error("Stripe is not configured");

  return stripe.accounts.create({
    type: "express",
    email,
    capabilities: {
      transfers: { requested: true },
    },
  });
}

export async function createPayout(userId: string, amountCents: number, connectId: string) {
  if (!stripe) throw new Error("Stripe is not configured");

  const transfer = await stripe.transfers.create({
    amount: amountCents,
    currency: "usd",
    destination: connectId,
    metadata: { userId, type: "withdrawal" },
  });

  return transfer;
}
