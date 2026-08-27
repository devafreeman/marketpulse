import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const markets = [
  {
    slug: "fed-rate-cut-2026",
    title: "Will the Fed cut rates before July 2026?",
    description:
      "Resolves YES if the Federal Reserve announces a rate cut at any FOMC meeting before July 1, 2026.",
    category: "economics",
    yesPrice: 62,
    closeTime: new Date("2026-06-30"),
  },
  {
    slug: "btc-150k-2026",
    title: "Will Bitcoin exceed $150,000 in 2026?",
    description:
      "Resolves YES if BTC/USD trades at or above $150,000 on any major exchange before Dec 31, 2026.",
    category: "crypto",
    yesPrice: 38,
    closeTime: new Date("2026-12-31"),
  },
  {
    slug: "super-bowl-chiefs",
    title: "Will the Kansas City Chiefs win Super Bowl LXI?",
    description:
      "Resolves YES if the Kansas City Chiefs win Super Bowl LXI (2027 season championship game).",
    category: "sports",
    yesPrice: 22,
    closeTime: new Date("2027-02-14"),
  },
  {
    slug: "us-recession-2026",
    title: "Will the US enter a recession in 2026?",
    description:
      "Resolves YES if the NBER officially declares a US recession with a start date in 2026.",
    category: "economics",
    yesPrice: 28,
    closeTime: new Date("2026-12-31"),
  },
  {
    slug: "ai-agi-2027",
    title: "Will a major lab claim AGI by end of 2027?",
    description:
      "Resolves YES if OpenAI, Anthropic, Google DeepMind, or Meta publicly claims achieving AGI before Jan 1, 2028.",
    category: "science",
    yesPrice: 15,
    closeTime: new Date("2027-12-31"),
  },
  {
    slug: "midterm-senate-2026",
    title: "Will Democrats control the Senate after 2026 midterms?",
    description:
      "Resolves YES if Democrats hold a majority in the US Senate following the November 2026 elections.",
    category: "politics",
    yesPrice: 48,
    closeTime: new Date("2026-11-15"),
  },
  {
    slug: "taylor-swift-album-2026",
    title: "Will Taylor Swift release a new album in 2026?",
    description:
      "Resolves YES if Taylor Swift releases a new studio album between Jan 1 and Dec 31, 2026.",
    category: "culture",
    yesPrice: 71,
    closeTime: new Date("2026-12-31"),
  },
  {
    slug: "spacex-starship-orbit",
    title: "Will SpaceX complete 50 Starship orbital launches in 2026?",
    description:
      "Resolves YES if SpaceX successfully completes 50 or more Starship orbital launch missions in calendar year 2026.",
    category: "science",
    yesPrice: 35,
    closeTime: new Date("2026-12-31"),
  },
];

async function main() {
  console.log("Seeding markets...");

  for (const m of markets) {
    await prisma.market.upsert({
      where: { slug: m.slug },
      update: m,
      create: { ...m, volume: Math.floor(Math.random() * 5000) + 500, liquidity: 1000 },
    });
  }

  console.log(`Seeded ${markets.length} markets.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
