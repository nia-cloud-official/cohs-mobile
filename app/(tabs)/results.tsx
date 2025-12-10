import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Calendar } from "react-native-calendars";
import Icon from "react-native-vector-icons/MaterialIcons";
import { fetchResultsByDate } from "@/api";
import { useLocalSearchParams } from "expo-router";

// Use the COLORS constant you provided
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

interface ResultsPageProps {
  setTab: (tab: string) => void;
  selectedDateForResults?: string | null;
  selectedModuleForResults?: number | null;
}

export default function ResultsPage({
  setTab,
  selectedDateForResults,
  selectedModuleForResults,
}: ResultsPageProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { date, moduleId } = useLocalSearchParams();

  async function loadResults(date: string, module_id?: number | null) {
    setLoading(true);
    try {
      const data = await fetchResultsByDate(date, module_id ?? undefined);
      setResults(data || []);
    } catch (err) {
      console.error("Error loading results:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  // Auto‑wire from modal
  useEffect(() => {
    if (selectedDateForResults) {
      setSelectedDate(selectedDateForResults);
      loadResults(selectedDateForResults, selectedModuleForResults);
    }
  }, [selectedDateForResults, selectedModuleForResults]);

  return (
    <View style={styles.container}>
      {/* Dark header card */}
      <View style={styles.darkHeaderCard}>
        <View style={styles.darkHeaderRow}>
          <Text style={styles.darkTitle}>Results Overview</Text>
        </View>
        <View style={styles.greenPill}>
          <View style={styles.greenDot} />
          <Text style={styles.greenPillText}>
            {selectedDate ? `Showing ${selectedDate}` : "Pick a date"}
          </Text>
        </View>
      </View>

      {/* Calendar */}
      <View style={styles.calendar}>
        <Calendar
          onDayPress={(day) => {
            const iso = day.dateString;
            setSelectedDate(iso);
            loadResults(iso, selectedModuleForResults);
          }}
          markedDates={
            selectedDate
              ? {
                  [selectedDate]: {
                    selected: true,
                    selectedColor: COLORS.accentBlue,
                  },
                }
              : {}
          }
          theme={{
            todayTextColor: COLORS.accentBlue,
            selectedDayBackgroundColor: COLORS.accentBlue,
            selectedDayTextColor: "#fff",
            arrowColor: COLORS.accentBlue,
            monthTextColor: COLORS.textPrimary,
            textDayFontWeight: "600",
            textMonthFontWeight: "700",
          }}
        />
      </View>

      {/* Results list */}
      <Text style={styles.sectionTitle}>Results</Text>
      {loading ? (
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Loading results…</Text>
        </View>
      ) : !selectedDate ? (
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Pick a date above</Text>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No results for {selectedDate}</Text>
        </View>
      ) : (
        <FlatList
          style={styles.vList}
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.resultCard}>
              <View>
                <Text style={styles.resultName}>
                  {item.code} – {item.name}
                </Text>
                <Text style={styles.resultDate}>{item.date}</Text>
              </View>
              <Text style={styles.resultPercent}>
                {item.percentage}% ({item.symbol})
              </Text>
            </View>
          )}
        />
      )}

      {/* Floating nav bar */}
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navItem} onPress={() => setTab("home")}>
          <Icon name="home" size={22} color={COLORS.textMuted} />
          <Text style={styles.navLabel}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setTab("modules")}
        >
          <Icon name="book" size={22} color={COLORS.textMuted} />
          <Text style={styles.navLabel}>Modules</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setTab("results")}
        >
          <Icon name="bar-chart" size={22} color={COLORS.accentBlue} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Results</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
    backgroundColor: COLORS.bgStart,
  },

  darkHeaderCard: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: COLORS.darkCard,
    padding: 16,
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  darkHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  darkTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textOnDark,
    lineHeight: 24,
  },
  greenPill: {
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: COLORS.greenMuted,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.greenAccent,
    marginRight: 6,
  },
  greenPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#065f46",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 16,
    marginBottom: 8,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },

  calendar: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.cardBG,
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  vList: { paddingHorizontal: 16, paddingBottom: 120 },
  resultCard: {
    backgroundColor: COLORS.cardBG,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  resultName: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  resultDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  resultPercent: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.accentBlue,
    marginLeft: 12,
    lineHeight: 22,
  },

  /* Loading / Empty states */
  loadingBox: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: COLORS.cardBG,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },

  emptyCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: COLORS.cardBG,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },

  /* Floating nav bar */
  navBar: {
    position: "absolute",
    bottom: 14,
    left: 16,
    right: 16,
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
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  navLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    letterSpacing: 0.2,
    lineHeight: 14,
  },
  navLabelActive: {
    color: COLORS.accentBlue,
    fontWeight: "700",
  },
});
