import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function RootLayout() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    async function checkAuth() {
      const token = await AsyncStorage.getItem("token");
      setLoggedIn(!!token);
    }
    checkAuth();
  }, []);

  if (loggedIn === null) {
    return null; // optional splash/loader here
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {loggedIn ? (
        <Stack.Screen name="(tabs)" />
      ) : (
        <Stack.Screen name="login" />
      )}
      <Stack.Screen name="notifications" />
    </Stack>
  );
}
