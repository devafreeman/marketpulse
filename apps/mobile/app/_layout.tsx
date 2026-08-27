import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: "#0f1419" },
          headerTintColor: "#10b981",
          tabBarStyle: { backgroundColor: "#1a2332", borderTopColor: "#2d3748" },
          tabBarActiveTintColor: "#10b981",
          tabBarInactiveTintColor: "#6b7280",
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: "Markets", tabBarLabel: "Markets" }}
        />
        <Tabs.Screen
          name="portfolio"
          options={{ title: "Portfolio", tabBarLabel: "Portfolio" }}
        />
        <Tabs.Screen
          name="wallet"
          options={{ title: "Wallet", tabBarLabel: "Wallet" }}
        />
        <Tabs.Screen
          name="market/[slug]"
          options={{ href: null, title: "Market" }}
        />
        <Tabs.Screen
          name="login"
          options={{ href: null, title: "Log in" }}
        />
      </Tabs>
    </>
  );
}
