import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import type { Market } from "@marketpulse/shared";
import { api } from "@/lib/api";

export default function MarketDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [market, setMarket] = useState<Market | null>(null);
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [price, setPrice] = useState("50");
  const [qty, setQty] = useState("10");

  useEffect(() => {
    api<{ market: Market }>(`/api/markets/${slug}`).then((d) => {
      setMarket(d.market);
      setPrice(String(d.market.yesPrice));
    });
  }, [slug]);

  const trade = async () => {
    try {
      const priceCents = parseInt(price, 10);
      const quantity = parseInt(qty, 10);
      const effectivePrice = side === "yes" ? priceCents : 100 - priceCents;
      await api(`/api/markets/${slug}/orders`, {
        method: "POST",
        body: JSON.stringify({
          side,
          type: "buy",
          priceCents: effectivePrice,
          quantity,
        }),
      });
      Alert.alert("Success", "Order submitted");
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Order failed");
    }
  };

  if (!market) {
    return (
      <View style={styles.container}>
        <Text style={styles.muted}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.category}>{market.category}</Text>
      <Text style={styles.title}>{market.title}</Text>
      <Text style={styles.desc}>{market.description}</Text>
      <Text style={styles.price}>{market.yesPrice}¢ Yes</Text>

      <View style={styles.toggleRow}>
        {(["yes", "no"] as const).map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.toggle, side === s && (s === "yes" ? styles.yesActive : styles.noActive)]}
            onPress={() => setSide(s)}
          >
            <Text style={styles.toggleText}>{s.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Price (¢)</Text>
      <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="number-pad" />

      <Text style={styles.label}>Contracts</Text>
      <TextInput style={styles.input} value={qty} onChangeText={setQty} keyboardType="number-pad" />

      <TouchableOpacity style={styles.tradeBtn} onPress={trade}>
        <Text style={styles.tradeBtnText}>BUY {side.toUpperCase()}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1419" },
  content: { padding: 20 },
  muted: { color: "#6b7280", textAlign: "center", marginTop: 40 },
  category: { color: "#10b981", fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  title: { color: "#f3f4f6", fontSize: 22, fontWeight: "700", marginTop: 8, marginBottom: 12 },
  desc: { color: "#9ca3af", fontSize: 14, lineHeight: 20, marginBottom: 16 },
  price: { color: "#10b981", fontSize: 32, fontWeight: "800", marginBottom: 24 },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  toggle: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#1a2332",
    alignItems: "center",
  },
  yesActive: { backgroundColor: "#10b981" },
  noActive: { backgroundColor: "#ef4444" },
  toggleText: { color: "#fff", fontWeight: "700" },
  label: { color: "#9ca3af", fontSize: 12, marginBottom: 4 },
  input: {
    backgroundColor: "#1a2332",
    borderRadius: 8,
    padding: 12,
    color: "#f3f4f6",
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  tradeBtn: {
    backgroundColor: "#10b981",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  tradeBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
