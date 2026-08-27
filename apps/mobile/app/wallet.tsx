import { View, Text, StyleSheet } from "react-native";

export default function WalletScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Wallet</Text>
      <Text style={styles.muted}>
        Deposits and withdrawals are managed on the web app. Configure Stripe in
        apps/web/.env.local for real-money flows.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1419", padding: 20 },
  title: { color: "#f3f4f6", fontSize: 24, fontWeight: "700", marginBottom: 12 },
  muted: { color: "#9ca3af", lineHeight: 22 },
});
