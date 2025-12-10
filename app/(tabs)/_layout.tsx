import { Tabs } from "expo-router";

import Icon from "react-native-vector-icons/Ionicons";
import { Ionicons } from "@expo/vector-icons";
import { NotificationsProvider } from "./../../context/NotificationsContext";

export default function Layout() {
  const COLORS = {
    bgStart: "#f6f7fb",
    bgEnd: "#ffffff",

    textPrimary: "#0f172a",
    textMuted: "#64748b",
    textOnDark: "#ffffff",

    darkCard: "#111827", // dark header card background
    greenAccent: "#22c55e", // bright green accent
    greenMuted: "#86efac", // soft green pill background

    cardBG: "#ffffff",
    cardBorder: "#e5e7eb",

    shadow: "rgba(17, 24, 39, 0.12)", // card shadow
    navBG: "#ffffff",
    navShadow: "rgba(17, 24, 39, 0.18)",
    navBorder: "#e5e7eb",
    accentBlue: "#2563eb",
  };

  return (
    <NotificationsProvider>
      <Tabs
  screenOptions={{
    headerShown: false,
    tabBarStyle: {
      position: "absolute",
      paddingBottom:50,
      paddingTop:20,
      alignSelf: "center",            // fixed width, adjust as needed
      height: 64,
      backgroundColor: COLORS.navBG,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: COLORS.navBorder,
      flexDirection: "row",
      justifyContent: "space-around",
      alignItems: "center",
      shadowColor: COLORS.navShadow,
      shadowOpacity: 1,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 18,
    },
    tabBarLabelStyle: {
      fontSize: 11,
      marginTop: 2,
    },
    tabBarActiveTintColor: COLORS.accentBlue,
    tabBarInactiveTintColor: COLORS.textMuted,
  }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarItemStyle: { padding: 2, width: 2 },
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="results"
        options={{
          title: "Result",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
        }}
      />
       <Tabs.Screen
        name="notice"
        options={{
          title: "Notifications",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="about"
        options={{
          title: "About",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="information-circle-outline" size={size} color={color} />
          ),
        }}
      />
      {/* remove notifications tab here */}
    </Tabs>
    </NotificationsProvider>
  );
}
