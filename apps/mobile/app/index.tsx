import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { Link } from "expo-router";
import type { Market } from "@marketpulse/shared";
import { impliedProbability } from "@marketpulse/shared";
import { api, API_BASE } from "@/lib/api";

export default function MarketsScreen() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await api<{ markets: Market[] }>("/api/markets");
      setMarkets(data.markets);
    } catch {
      setMarkets([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.logo}>
          Market<Text style={styles.logoAccent}>Pulse</Text>
        </Text>
        <Text style={styles.subtitle}>Trade on what happens next</Text>
        <Link href="/login" asChild>
          <TouchableOpacity style={styles.loginBtn}>
            <Text style={styles.loginBtnText}>Log in / Sign up</Text>
          </TouchableOpacity>
        </Link>
      </View>

      <FlatList
        data={markets}
        keyExtractor={(m) => m.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10b981" />
        }
        renderItem={({ item }) => {
          const prob = impliedProbability(item.yesPrice);
          return (
            <Link href={`/market/${item.slug}`} asChild>
              <TouchableOpacity style={styles.card}>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${prob}%` }]} />
                </View>
                <View style={styles.row}>
                  <Text style={styles.yes}>{prob}% Yes</Text>
                  <Text style={styles.vol}>{item.volume} vol</Text>
                </View>
              </TouchableOpacity>
            </Link>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No markets — start the web server at {API_BASE}
          </Text>
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1419" },
  hero: { padding: 20, paddingTop: 8 },
  logo: { fontSize: 28, fontWeight: "800", color: "#f3f4f6" },
  logoAccent: { color: "#10b981" },
  subtitle: { color: "#9ca3af", marginTop: 4, marginBottom: 12 },
  loginBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#10b981",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  loginBtnText: { color: "#fff", fontWeight: "600" },
  list: { padding: 16, paddingTop: 0 },
  card: {
    backgroundColor: "#1a2332",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  category: {
    color: "#10b981",
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
    marginBottom: 6,
  },
  title: { color: "#f3f4f6", fontSize: 15, fontWeight: "600", marginBottom: 12 },
  barBg: {
    height: 6,
    backgroundColor: "#0f1419",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  barFill: { height: "100%", backgroundColor: "#10b981", borderRadius: 3 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  yes: { color: "#10b981", fontSize: 12, fontWeight: "600" },
  vol: { color: "#6b7280", fontSize: 12 },
  empty: { color: "#6b7280", textAlign: "center", marginTop: 40 },
});
