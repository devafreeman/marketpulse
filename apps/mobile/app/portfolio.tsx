import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import type { UserPortfolio } from "@marketpulse/shared";
import { formatCents } from "@marketpulse/shared";
import { api } from "@/lib/api";

export default function PortfolioScreen() {
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null);

  useEffect(() => {
    api<{ portfolio: UserPortfolio }>("/api/portfolio")
      .then((d) => setPortfolio(d.portfolio))
      .catch(() => setPortfolio(null));
  }, []);

  if (!portfolio) {
    return (
      <View style={styles.container}>
        <Text style={styles.muted}>Log in on web to sync portfolio</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.statRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Balance</Text>
          <Text style={styles.statValue}>{formatCents(portfolio.balance)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>P&L</Text>
          <Text style={[styles.statValue, portfolio.totalPnl >= 0 ? styles.green : styles.red]}>
            {portfolio.totalPnl >= 0 ? "+" : "-"}{formatCents(Math.abs(portfolio.totalPnl))}
          </Text>
        </View>
      </View>

      <Text style={styles.section}>Positions</Text>
      {portfolio.positions.length === 0 ? (
        <Text style={styles.muted}>No open positions</Text>
      ) : (
        portfolio.positions.map((p) => (
          <View key={p.marketId} style={styles.card}>
            <Text style={styles.cardTitle}>{p.marketTitle}</Text>
            <Text style={styles.muted}>
              {p.yesShares > 0 && `${p.yesShares} Yes `}
              {p.noShares > 0 && `${p.noShares} No`}
            </Text>
            <Text style={styles.green}>{formatCents(p.currentValue)}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1419" },
  content: { padding: 20 },
  muted: { color: "#6b7280", textAlign: "center", marginTop: 40 },
  statRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  stat: {
    flex: 1,
    backgroundColor: "#1a2332",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  statLabel: { color: "#6b7280", fontSize: 12 },
  statValue: { color: "#f3f4f6", fontSize: 22, fontWeight: "700", marginTop: 4 },
  green: { color: "#10b981" },
  red: { color: "#ef4444" },
  section: { color: "#f3f4f6", fontSize: 18, fontWeight: "600", marginBottom: 12 },
  card: {
    backgroundColor: "#1a2332",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  cardTitle: { color: "#f3f4f6", fontWeight: "600", marginBottom: 4 },
});
