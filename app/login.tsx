import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { studentLogin, setToken } from "@/api";
import { theme } from "@/theme";
import { avatars } from "@/avatars";

export default function LoginScreen() {
  const [studentNumber, setStudentNumber] = useState("");
  const [password, setPassword] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("hasAvatarSet").then((value) => {
      setShowAvatarPicker(value !== "true"); // show only if not set
    });
  }, []);

  async function onSubmit() {
    setError("");
    try {
      const data = await studentLogin(
        studentNumber.trim(),
        password || undefined,
        selectedAvatar || undefined
      );
      await setToken(data.token);

      // If avatar was chosen, mark it as set
      if (selectedAvatar) {
        await AsyncStorage.setItem("hasAvatarSet", "true");
      }

      router.replace("/(tabs)");
    } catch (e: any) {
      const msg = e?.response?.data?.error || e?.message || "Login failed.";
      setError(msg);
    }
  }

  return (
    <View style={styles.container}>
      {/* Logo + Title */}
      <Image
        source={require("@/../assets/images/logo.png")}
        style={styles.logo}
      />
      <Text style={styles.title}>Login</Text>

      {/* Inputs */}
      <TextInput
        placeholder="Enter your student ID"
        placeholderTextColor={theme.textMuted}
        value={studentNumber}
        onChangeText={setStudentNumber}
        style={styles.input}
      />

      <TextInput
        placeholder="Enter your Password"
        placeholderTextColor={theme.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Login button */}
      <TouchableOpacity style={styles.button} onPress={onSubmit}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      {/* Avatar picker only on first login */}
      {showAvatarPicker && (
        <View style={styles.avatarSection}>
          <Text style={styles.avatarLabel}>Choose your avatar</Text>
          <FlatList
            data={avatars}
            horizontal
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setSelectedAvatar(item.id)}
                style={styles.avatarItem}
              >
                <Image
                  source={item.source}
                  style={[
                    styles.avatarImage,
                    selectedAvatar === item.id && styles.avatarSelected,
                  ]}
                />
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: 34,
    justifyContent: "center",
  },
  logo: {
    width: 300,
    height: 60,
    alignSelf: "center",
    marginBottom: 16,
  },
  title: {
    color: theme.text,
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    backgroundColor: "white",
    borderColor: "lightblue",
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    color: "black",
    marginBottom: 12,
  },
  button: {
    backgroundColor: theme.accentBlue,
    padding: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  buttonText: {
    color: "#ffffffff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },
  error: {
    color: theme.accentPink,
    marginBottom: 8,
    textAlign: "center",
  },
  footer: {
    color: theme.textMuted,
    textAlign: "center",
    marginTop: 24,
  },
  link: {
    color: theme.accentBlue,
    fontWeight: "700",
  },
  avatarSection: {
    marginTop: 32,
  },
  avatarLabel: {
    color: "black",
    fontSize: 14,
    marginBottom: 8,
    textAlign: "center",
  },
  avatarList: {
    justifyContent: "center",
  },
  avatarItem: {
    marginHorizontal: 6,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.border,
  },
  avatarSelected: {
    borderColor: theme.accentBlue,
    borderWidth: 2,
  },
});
