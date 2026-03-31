import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  LEVELS,
  PointEvent,
  getLevel,
  getNextLevel,
  useUser,
} from "@/context/UserContext";

const PRIMARY = "#2d7a4f";
const ACCENT  = "#e8672a";
const BG      = "#f4f7f4";

// ── Level progress bar ────────────────────────────────────────────────────────
function LevelBar({ points }: { points: number }) {
  const current  = getLevel(points);
  const next     = getNextLevel(points);
  const progress = next
    ? Math.min((points - current.minPoints) / (next.minPoints - current.minPoints), 1)
    : 1;

  return (
    <View style={levelStyles.wrap}>
      <View style={levelStyles.labels}>
        <Text style={levelStyles.currentLabel}>
          {current.emoji} {current.name}
        </Text>
        {next && (
          <Text style={levelStyles.nextLabel}>
            {next.emoji} {next.name} at {next.minPoints} pts
          </Text>
        )}
      </View>
      <View style={levelStyles.track}>
        <View
          style={[
            levelStyles.fill,
            { width: `${progress * 100}%` as any, backgroundColor: current.color },
          ]}
        />
      </View>
    </View>
  );
}

const levelStyles = StyleSheet.create({
  wrap:         { gap: 6 },
  labels:       { flexDirection: "row", justifyContent: "space-between" },
  currentLabel: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#1a3a2a" },
  nextLabel:    { fontSize: 12, fontFamily: "Inter_400Regular", color: "#888" },
  track:        { height: 8, borderRadius: 4, backgroundColor: "#e0e0d8", overflow: "hidden" },
  fill:         { height: 8, borderRadius: 4 },
});

// ── Stat box ─────────────────────────────────────────────────────────────────
function StatBox({ value, label, icon, color }: { value: number; label: string; icon: string; color: string }) {
  return (
    <View style={statStyles.box}>
      <View style={[statStyles.iconWrap, { backgroundColor: color + "18" }]}>
        <Ionicons name={icon as any} size={18} color={color} />
      </View>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box:      { flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 14, alignItems: "center", gap: 6, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  iconWrap: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  value:    { fontSize: 24, fontFamily: "Inter_700Bold", color: "#1a3a2a" },
  label:    { fontSize: 11, fontFamily: "Inter_500Medium", color: "#888", textAlign: "center" },
});

// ── Achievement badge ─────────────────────────────────────────────────────────
interface Achievement {
  id: string;
  emoji: string;
  label: string;
  desc: string;
  unlocked: boolean;
}

function AchievementBadge({ a }: { a: Achievement }) {
  return (
    <View style={[achStyles.badge, !a.unlocked && achStyles.badgeLocked]}>
      <Text style={achStyles.emoji}>{a.unlocked ? a.emoji : "🔒"}</Text>
      <Text style={[achStyles.label, !a.unlocked && achStyles.labelLocked]}>{a.label}</Text>
      <Text style={achStyles.desc} numberOfLines={2}>{a.desc}</Text>
    </View>
  );
}

const achStyles = StyleSheet.create({
  badge:       { width: 100, backgroundColor: "#fff", borderRadius: 16, padding: 12, alignItems: "center", gap: 4, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  badgeLocked: { opacity: 0.5 },
  emoji:       { fontSize: 28 },
  label:       { fontSize: 12, fontFamily: "Inter_700Bold", color: "#1a3a2a", textAlign: "center" },
  labelLocked: { color: "#aaa" },
  desc:        { fontSize: 10, fontFamily: "Inter_400Regular", color: "#888", textAlign: "center", lineHeight: 14 },
});

// ── Point event row ───────────────────────────────────────────────────────────
function PointRow({ event }: { event: PointEvent }) {
  const date = new Date(event.createdAt);
  const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateStr = date.toLocaleDateString([], { month: "short", day: "numeric" });

  return (
    <View style={ptStyles.row}>
      <View style={ptStyles.dot} />
      <View style={{ flex: 1 }}>
        <Text style={ptStyles.reason}>{event.reason}</Text>
        <Text style={ptStyles.time}>{dateStr} · {timeStr}</Text>
      </View>
      <Text style={ptStyles.pts}>+{event.points} pts</Text>
    </View>
  );
}

const ptStyles = StyleSheet.create({
  row:    { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  dot:    { width: 8, height: 8, borderRadius: 4, backgroundColor: PRIMARY, flexShrink: 0 },
  reason: { fontSize: 14, fontFamily: "Inter_500Medium", color: "#1a3a2a" },
  time:   { fontSize: 12, fontFamily: "Inter_400Regular", color: "#aaa", marginTop: 2 },
  pts:    { fontSize: 14, fontFamily: "Inter_700Bold", color: PRIMARY },
});

// ── Main screen ───────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { userName, points, pointEvents, stats } = useUser();
  const insets     = useSafeAreaInsets();
  const paddingTop = Platform.OS === "web" ? 67 : insets.top;
  const level      = getLevel(points);

  // Achievements
  const achievements: Achievement[] = [
    {
      id: "joined",
      emoji: "🌱",
      label: "Welcome!",
      desc: "Joined the community",
      unlocked: true,
    },
    {
      id: "first_help",
      emoji: "🤝",
      label: "First Helper",
      desc: "Helped a neighbour for the first time",
      unlocked: stats.ridesHelped >= 1,
    },
    {
      id: "offer_3",
      emoji: "🚗",
      label: "Ride Giver",
      desc: "Offered 3 rides",
      unlocked: stats.ridesOffered >= 3,
    },
    {
      id: "completed_5",
      emoji: "⭐",
      label: "Trip Master",
      desc: "Completed 5 trips",
      unlocked: stats.tripsCompleted >= 5,
    },
    {
      id: "companion",
      emoji: "👥",
      label: "Companion",
      desc: "Completed a companion trip",
      unlocked: stats.companionTrips >= 1,
    },
    {
      id: "champion",
      emoji: "🏆",
      label: "Champion",
      desc: "Reached 500 points",
      unlocked: points >= 500,
    },
  ];

  return (
    <View style={[styles.root, { paddingTop }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Avatar + name ── */}
        <View style={styles.heroCard}>
          <View style={[styles.avatarRing, { borderColor: level.color }]}>
            <View style={[styles.avatar, { backgroundColor: level.color }]}>
              <Text style={styles.avatarLetter}>
                {(userName[0] || "?").toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.name}>{userName || "Neighbor"}</Text>
          <View style={[styles.levelPill, { backgroundColor: level.color }]}>
            <Text style={styles.levelPillTxt}>{level.emoji} {level.name}</Text>
          </View>
        </View>

        {/* ── Points card ── */}
        <View style={styles.pointsCard}>
          <View style={styles.pointsHeader}>
            <Ionicons name="star" size={22} color="#d4a017" />
            <Text style={styles.pointsTitle}>Community Points</Text>
            <Text style={styles.pointsValue}>{points}</Text>
          </View>
          <LevelBar points={points} />

          {/* How to earn */}
          <View style={styles.earnGrid}>
            {[
              { icon: "car",        color: PRIMARY, label: "Offer a ride",   pts: "+5 pts"  },
              { icon: "hand-left",  color: ACCENT,  label: "Help someone",   pts: "+10 pts" },
              { icon: "flag",       color: PRIMARY, label: "Complete trip",  pts: "+15 pts" },
              { icon: "people",     color: "#9b59b6", label: "Companion trip", pts: "+20 pts" },
            ].map((item) => (
              <View key={item.label} style={styles.earnItem}>
                <Ionicons name={item.icon as any} size={16} color={item.color} />
                <Text style={styles.earnLabel}>{item.label}</Text>
                <Text style={[styles.earnPts, { color: item.color }]}>{item.pts}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Stats ── */}
        <Text style={styles.sectionLabel}>YOUR STATS</Text>
        <View style={styles.statsRow}>
          <StatBox value={stats.ridesHelped}    label="Rides Helped"   icon="hand-left"     color={ACCENT}   />
          <StatBox value={stats.ridesOffered}   label="Rides Offered"  icon="car"           color={PRIMARY}  />
          <StatBox value={stats.tripsCompleted} label="Trips Done"     icon="checkmark-circle" color="#27ae60" />
        </View>

        {/* ── Achievements ── */}
        <Text style={styles.sectionLabel}>ACHIEVEMENTS</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.achRow}
        >
          {achievements.map((a) => (
            <AchievementBadge key={a.id} a={a} />
          ))}
        </ScrollView>

        {/* ── Point history ── */}
        <Text style={styles.sectionLabel}>POINT HISTORY</Text>
        <View style={styles.historyCard}>
          {pointEvents.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Ionicons name="star-outline" size={32} color="#ccc" />
              <Text style={styles.emptyHistoryTxt}>
                Start helping neighbours to earn points!
              </Text>
            </View>
          ) : (
            pointEvents.slice(0, 10).map((ev, i) => (
              <View key={ev.id}>
                {i > 0 && <View style={styles.divider} />}
                <PointRow event={ev} />
              </View>
            ))
          )}
        </View>

        {/* ── All levels reference ── */}
        <Text style={styles.sectionLabel}>ALL LEVELS</Text>
        <View style={styles.levelsCard}>
          {LEVELS.map((l) => {
            const isCurrentLevel = getLevel(points).name === l.name;
            return (
              <View key={l.name} style={[styles.levelRow, isCurrentLevel && styles.levelRowActive]}>
                <Text style={styles.levelEmoji}>{l.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.levelName, isCurrentLevel && { color: l.color }]}>{l.name}</Text>
                  <Text style={styles.levelMin}>{l.minPoints}+ points</Text>
                </View>
                {isCurrentLevel && (
                  <View style={[styles.currentBadge, { backgroundColor: l.color }]}>
                    <Text style={styles.currentBadgeTxt}>Current</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: BG },
  scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 14 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#aaa", letterSpacing: 1.2, marginBottom: -6, marginTop: 4 },

  // Hero
  heroCard: { alignItems: "center", paddingVertical: 24, backgroundColor: "#fff", borderRadius: 24, gap: 10, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  avatarRing: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  avatar:     { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  avatarLetter: { fontSize: 36, fontFamily: "Inter_700Bold", color: "#fff" },
  name:       { fontSize: 26, fontFamily: "Inter_700Bold", color: "#1a3a2a", letterSpacing: -0.5 },
  levelPill:  { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5 },
  levelPillTxt: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" },

  // Points
  pointsCard: { backgroundColor: "#fff", borderRadius: 20, padding: 18, gap: 14, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  pointsHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  pointsTitle:  { flex: 1, fontSize: 16, fontFamily: "Inter_700Bold", color: "#1a3a2a" },
  pointsValue:  { fontSize: 28, fontFamily: "Inter_700Bold", color: PRIMARY },
  earnGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  earnItem: { flex: 1, minWidth: "45%", flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: BG, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10 },
  earnLabel: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: "#555" },
  earnPts:   { fontSize: 12, fontFamily: "Inter_700Bold" },

  // Stats
  statsRow: { flexDirection: "row", gap: 10 },

  // Achievements
  achRow: { gap: 10, paddingVertical: 4 },

  // History
  historyCard: { backgroundColor: "#fff", borderRadius: 20, padding: 16, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  divider:     { height: 1, backgroundColor: "#f0f0ee" },
  emptyHistory: { alignItems: "center", gap: 8, paddingVertical: 24 },
  emptyHistoryTxt: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#bbb", textAlign: "center" },

  // Levels
  levelsCard:      { backgroundColor: "#fff", borderRadius: 20, overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, marginBottom: 8 },
  levelRow:        { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: "#f0f0ee" },
  levelRowActive:  { backgroundColor: "#f8fdf8" },
  levelEmoji:      { fontSize: 22 },
  levelName:       { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#333" },
  levelMin:        { fontSize: 12, fontFamily: "Inter_400Regular", color: "#aaa", marginTop: 1 },
  currentBadge:    { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  currentBadgeTxt: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
});
