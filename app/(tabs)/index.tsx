import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "react-native-vector-icons/Ionicons";
import { Calendar } from "react-native-calendars";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

import {
  fetchProfile,
  fetchModules,
  fetchNotifications,
  fetchResultsByDate,
  fetchLatestResults,
} from "@/api";
import { avatars } from "@/avatars";

const { width } = Dimensions.get("window");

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

/**
 * Minimal tabs (only what the app actually uses):
 * - Home (dashboard)
 * - Results (full results list)
 * - Notice (notifications)
 */
type TabKey = "home" | "results" | "notice";

export default function IndexScreen() {
  const navigation = useNavigation();
  const [profile, setProfile] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [latestResults, setLatestResults] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [selectedDateForResults, setSelectedDateForResults] = useState<
    string | null
  >(null);
  const [selectedModuleForResults, setSelectedModuleForResults] = useState<
    number | null
  >(null);

  const [tab, setTab] = useState<TabKey>("home");

  // Modal and calendar state
  const [modulePickerOpen, setModulePickerOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState<any | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [moduleResults, setModuleResults] = useState<any[]>([]);
  const [loadingModuleResults, setLoadingModuleResults] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        router.replace("/login"); // redirect if not logged in
      }
    }
    checkAuth();
  }, []);

  useEffect(() => {
    async function load() {
      const p = await fetchProfile();
      const m = await fetchModules();
      const n = await fetchNotifications();

      // Pull today's results for overall list view
      const today = new Date().toISOString().slice(0, 10);
      const r = await fetchResultsByDate(today).catch(() => ({ results: [] }));

      setProfile(p);
      setModules(m || []);
      setNotifications(n || []);
      setResults((r as any)?.results || []);

      const lr = await fetchLatestResults().catch(() => ({ results: [] }));
      setLatestResults(lr || []);
    }
    load();
  }, []);

  const avatarSource = profile?.avatar_id
    ? avatars.find((a) => a.id === profile.avatar_id)?.source
    : avatars[0].source;

  const unreadNotices = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  // Calendar helpers — render a simple grid for the current month
  const calendar = useMemo(() => buildCalendar(), []);

  // Open module -> date picker modal
  function openModuleDatePicker(module: any) {
    setSelectedModule(module);
    setSelectedDate(null);
    setModuleResults([]);
    setModulePickerOpen(true);
  }

  // When a date is selected
  async function onSelectDate(iso: string) {
    setSelectedDate(iso);
    setLoadingModuleResults(true);
    try {
      if (selectedModule?.id) {
        const data = await fetchResultsByDate(iso, selectedModule.id);
        setModuleResults(data || []);
      } else {
        setModuleResults([]);
      }
    } catch (err) {
      console.error("Error fetching module results:", err);
      setModuleResults([]);
    } finally {
      setLoadingModuleResults(false);
    }
  }

  // inside your Dashboard component
  const router = useRouter();

  async function handleLogout() {
    await AsyncStorage.removeItem("token"); // clear saved token
    router.replace("/login"); // go back to login
  }

  return (
    <LinearGradient
      colors={[COLORS.bgStart, COLORS.bgEnd]}
      style={styles.container}
    >
      <StatusBar hidden={true} />

      {/* Top app bar: back arrow (visual), title, notifications icon */}
      <View style={styles.appBar}>
        {/* Top app bar left slot — school logo inline styled */}
        <Image
          source={require("./../../assets/images/logo-nobg.png")}
          style={{
            width: 150,
            height: 32,
            resizeMode: "fit",
            marginRight: 8,
          }}
        />

        <Text style={styles.appBarTitle}></Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            navigation.navigate("notice"); // 👈 must match file name
          }}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 8,
            position: "relative",
          }}
        >
          <Icon
            name="notifications-outline"
            size={22}
            color={COLORS.textPrimary}
          />
          {unreadNotices > 0 && (
            <View
              style={{
                position: "absolute",
                top: -6,
                right: -6,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: COLORS.accentBlue,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: "#fff",
                }}
              >
                {unreadNotices}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Dark header card with green accent pill + logout */}
      <View style={styles.darkHeaderCard}>
        <View style={styles.darkHeaderRow}>
          <Image source={avatarSource} style={styles.darkAvatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.darkTitle} numberOfLines={1}>
              {profile?.student_number ?? "Student"}
            </Text>
            <Text style={styles.darkSub} numberOfLines={1}>
              {modules.length} modules • {unreadNotices} notices
            </Text>
          </View>
        </View>

        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}
        >
          <View style={styles.greenPill}>
            <View style={styles.greenDot} />
            <Text style={styles.greenPillText}>Verified profile</Text>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
          </View>

        
        </View>
      </View>

      {/* Section: Modules — cards match attachment style; tapping opens calendar modal */}
      <Text style={styles.sectionTitle}>Modules</Text>
      <FlatList
        data={modules}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hList}
        style={{ height: 1, paddingBottom: 130 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => openModuleDatePicker(item)}
            style={styles.moduleCard}
          >
            <Text style={styles.moduleName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.moduleCode} numberOfLines={1}>
              {item.code}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No modules</Text>
          </View>
        }
      />

      {/* Section: Latest results — vertical list, percentage right aligned */}
      <Text style={styles.sectionTitle}>Latest results</Text>
      <FlatList
        data={latestResults} // 👈 use latestResults state here
        keyExtractor={(item) =>
          item.id?.toString() ?? `${item.module_id}-${item.date}`
        }
        contentContainerStyle={styles.vList}
        renderItem={({ item }) => (
          <View style={styles.resultCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultName} numberOfLines={1}>
                {item.name} {/* API already gives module name */}
              </Text>
              <Text style={styles.resultDate}>{item.date}</Text>
            </View>
            <Text style={styles.resultPercent}>
              {item.percentage != null ? `${item.percentage}%` : "--%"}
            </Text>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate("results", {
                  date: item.date,
                  moduleId: item.module_id,
                });
              }}
            >
              <Icon name="arrow-forward" size={20} color={COLORS.accentBlue} />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.resultCard}>
            <Text style={styles.resultName}>No recent results</Text>
            <Text style={styles.resultPercent}>--%</Text>
          </View>
        }
      />

      {/* Module date picker + results modal */}
      <Modal
        visible={modulePickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModulePickerOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setModulePickerOpen(false)}
        />
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {selectedModule?.name ?? "Select module"}
            </Text>
            <TouchableOpacity
              onPress={() => setModulePickerOpen(false)}
              activeOpacity={0.8}
            >
              <Icon name="close" size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Calendar */}
          <Text style={styles.modalSubTitle}>Pick a date</Text>
          <Calendar
            onDayPress={(day) => {
              const iso = day.dateString; // YYYY-MM-DD
              onSelectDate(iso);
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
            style={styles.calendar}
          />

          {/* Results */}
          {loadingModuleResults ? (
            <View style={styles.loadingBox}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : moduleResults.length === 0 ? (
            <View style={styles.loadingBox}>
              <Text style={styles.loadingText}>
                No results for selected date
              </Text>
              <TouchableOpacity
                style={styles.fullResultsButton}
                onPress={() => {
                  setModulePickerOpen(false);
                  // ✅ Switch to your results tab
                  setTab("results");
                  // Pass context to Results tab
                  setSelectedDateForResults(selectedDate);
                  setSelectedModuleForResults(selectedModule?.id ?? null);
                }}
              >
                <Text style={styles.fullResultsButtonText}>
                  View All Results
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={moduleResults}
              keyExtractor={(item, idx) => idx.toString()}
              renderItem={({ item }) => (
                <View style={styles.modalResultRow}>
                  <Text style={styles.modalResultName}>
                    {selectedModule?.name}
                  </Text>
                  <Text style={styles.modalResultPercent}>
                    {item.percentage != null ? `${item.percentage}%` : "--%"}
                  </Text>
                </View>
              )}
            />
          )}
        </View>
      </Modal>
    </LinearGradient>
  );
}

/* ---------- Helpers ---------- */

/**
 * Build a simple calendar grid for the current month (1..today+7 days),
 * each day has ISO (YYYY-MM-DD) and label (day number).
 */
function buildCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-based
  const today = now.getDate();

  const start = 1;
  const end = Math.min(daysInMonth(year, month), today + 7); // a little ahead

  const days = [];
  for (let d = start; d <= end; d++) {
    const iso = isoDate(year, month + 1, d);
    days.push({ iso, label: String(d) });
  }
  return { days };
}

function daysInMonth(year: number, monthZeroBased: number) {
  return new Date(year, monthZeroBased + 1, 0).getDate();
}

function isoDate(year: number, monthOneBased: number, day: number) {
  const mm = String(monthOneBased).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/* ---------- Components ---------- */

function NavItem({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.navItem}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Icon
        name={icon}
        size={22}
        color={active ? COLORS.accentBlue : COLORS.textMuted}
        style={{ marginBottom: 2 }}
      />
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 34,
    backgroundColor: "#f6f7fb",
  },

  // Top app bar (no Expo template nav)
  appBar: {
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
  },
  appBarIconLeft: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundImage: "./../../assets/images/logo.png",
  },
  appBarTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  appBarIconRight: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    position: "relative",
  },
  noticeDot: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accentBlue,
  },

  appLogo: {
    position: "relative",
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
    width: 320,
    height: 100,
  },
  // Dark header card with green pill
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
  darkAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
  },
  darkTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textOnDark,
    lineHeight: 24,
  },
  darkSub: {
    fontSize: 13,
    color: "#d1d5db",
    marginTop: 2,
    lineHeight: 18,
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

  // Module cards (horizontal)
  hList: { paddingLeft: 16, height: 3 },
  moduleCard: {
    width: width * 0.62,
    backgroundColor: COLORS.cardBG,
    height: 115, // was 140
    borderRadius: 14,
    padding: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  moduleName: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  moduleCode: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },

  // Results list (vertical)
  vList: { paddingHorizontal: 16, paddingBottom: 105 },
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

  logoutButton: {
  marginLeft: 12,
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 12,
  backgroundColor: "#ef4444", // red accent
},
logoutText: {
  color: "#fff",
  fontSize: 12,
  fontWeight: "600",
},

  fullResultsButton: {
    marginTop: 12,
    backgroundColor: COLORS.accentBlue,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  fullResultsButtonText: {
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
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

  // Empty card
  emptyCard: {
    width: width * 0.62,
    backgroundColor: COLORS.cardBG,
    borderRadius: 14,
    padding: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },

  // Floating rounded bottom nav (smooth corners)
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
    width: (width - 32) / 3,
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

  // Overlay content area for secondary tabs
  overlayContent: {
    position: "absolute",
    top: 92,
    left: 0,
    right: 0,
    bottom: 90,
  },

  // Modal styles
  calendar: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.35)",
  },

  modalCard: {
    position: "absolute",
    left: 16,
    right: 16,
    top: "20%",
    backgroundColor: COLORS.cardBG,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  modalTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  modalSubTitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 8,
  },

  loadingBox: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },

  modalResultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: COLORS.cardBorder,
  },

  modalResultName: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },

  modalResultPercent: {
    fontSize: 14,
    color: COLORS.accentBlue,
    fontWeight: "700",
  },

  // Calendar grid
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  calendarDay: {
    width: (width - 16 * 2 - 8 * 4) / 5, // 5 columns with gaps
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.cardBG,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.shadow,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  calendarDayActive: {
    borderColor: COLORS.accentBlue,
  },
  calendarDayText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  calendarDayTextActive: {
    color: COLORS.accentBlue,
  },

  loadingBox: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },

  modalResultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  modalResultName: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  modalResultPercent: {
    fontSize: 14,
    color: COLORS.accentBlue,
    fontWeight: "700",
  },

  noticeBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accentBlue,
    marginLeft: 12,
  },
});
