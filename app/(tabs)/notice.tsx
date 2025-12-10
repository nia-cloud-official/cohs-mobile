import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from "react-native";
import { fetchNotifications, markNotificationRead } from "@/api";
import { LinearGradient } from "expo-linear-gradient";
import { useNotifications } from "./../../context/NotificationsContext";

const COLORS = {
  bgStart: "#f6f7fb",
  bgEnd: "#ffffff",
  text: "#0f172a",
  muted: "#64748b",
  accentBlue: "#2563eb",
  cardBG: "#ffffff",
  border: "#e5e7eb",
  shadow: "rgba(17,24,39,0.12)",
};

export default function NoticeScreen() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);


  useEffect(() => {
    async function load() {
      const n = await fetchNotifications();
      setNotifications(n || []);
    }
    load();
  }, []);

async function openNotification(item: any) {
  // open modal with selected notification
  setSelected(item);

  // if unread, mark it read in backend + update local state
  if (!item.is_read) {
    try {
      await markNotificationRead(item.id);

      // update local state so badge disappears immediately
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === item.id ? { ...n, is_read: true } : n
        )
      );
    } catch (err) {
      console.error("Failed to mark notification read:", err);
    }
  }
}


  return (
    <LinearGradient colors={[COLORS.bgStart, COLORS.bgEnd]} style={styles.container}>
      <View style={{ flex: 1, padding: 16 }}>
        <Text style={styles.sectionTitle}>Notices</Text>
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => openNotification(item)}>
              <View style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSub} numberOfLines={1}>
                    {item.body}
                  </Text>
                </View>
                {!item.is_read && <View style={styles.badge} />}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.card}>
              <Text style={styles.cardTitle}>No notices</Text>
              <Text style={styles.cardSub}>You’re all caught up.</Text>
            </View>
          }
        />
      </View>

      {/* Modal for notification details */}
      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>{selected?.title}</Text>
            <Text style={styles.cardSub}>{selected?.body}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelected(null)}
            >
              <Text style={{ color: "#fff" }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 34,
    backgroundColor: "#f6f7fb",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: COLORS.text,
  },
  card: {
    backgroundColor: COLORS.cardBG,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  cardTitle: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  cardSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  badge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accentBlue,
    marginLeft: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    backgroundColor: COLORS.cardBG,
    borderRadius: 14,
    padding: 20,
    width: "80%",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: COLORS.accentBlue,
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-end",
  },
});
