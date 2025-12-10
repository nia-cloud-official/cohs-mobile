// app/(tabs)/about.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function AboutPage() {
  const appVersion = "1.0.0"; // replace with dynamic version if needed

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <Image
          source={require("../../assets/images/inapp-logo.png")}
          style={{
            width: 150,
            height: 100,
            resizeMode: "fit",
            marginRight: 8,
          }}
        />
        <Text style={styles.appName}>COHS Student App</Text>
        <Text style={styles.tagline}>
          Empowering education with clarity and reliability
        </Text>
      </View>

      {/* Info Cards */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Version</Text>
        <Text style={styles.cardText}>App Version: {appVersion}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Credits</Text>
        <Text style={styles.cardText}>
          Design & Engineering: COHS Tech Division
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Support</Text>
        <Text style={styles.cardText}>
          For assistance or feedback, reach out:
        </Text>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => Linking.openURL("mailto:info@cohs.education")}
        >
          <Ionicons name="mail-outline" size={20} color="#2E86AB" />
          <Text style={styles.linkText}>info@cohs.education</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => Linking.openURL("tel:+263782096764")}
        >
          <Ionicons name="call-outline" size={20} color="#2E86AB" />
          <Text style={styles.linkText}>+263 77 123 4567</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => Linking.openURL("https://wa.me/+263779931219")}
        >
          <Ionicons name="logo-whatsapp" size={20} color="#2E86AB" />
          <Text style={styles.linkText}>WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => Linking.openURL("https://www.cohs.education")}
        >
          <Ionicons name="globe-outline" size={20} color="#2E86AB" />
          <Text style={styles.linkText}>www.cohs.education</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © 2025 COHS Student App. All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 34,
    backgroundColor: "#f9f9f9",
  },
  content: {
    padding: 16,
  },
  headerCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  appName: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 12,
    color: "#2E86AB",
  },
  tagline: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#2E86AB",
  },
  cardText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  linkText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#2E86AB",
    textDecorationLine: "underline",
  },
  footer: {
    marginTop: 24,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#888",
    textAlign: "center",
  },
});
