import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BigActionButton from "@/components/BigActionButton";
import RideCard from "@/components/RideCard";
import { useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

type NearbyTab = "requests" | "offers";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides, acceptRide, isLoading } = useRides();
  const { userName, points, addPoints, updateStats } = useUser();
  const [nearbyTab, setNearbyTab] = useState<NearbyTab>("requests");

  const recentRequests = rides.filter((r) => r.type === "request").slice(0, 4);
  const recentOffers   = rides.filter((r) => r.type === "offer").slice(0, 4);
  const displayed      = nearbyTab === "requests" ? recentRequests : recentOffers;

  const topPad    = (Platform.OS === "web" ? 67 : insets.top) + 20;
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 88;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const handleAccept = async (rideId: string) => {
    const ride = rides.find((r) => r.id === rideId);
    await acceptRide(rideId, userName);
    if (ride) {
      const isCompanion = ride.wantsCompanion;
      const pts  = isCompanion ? 20 : ride.type === "request" ? 10 : 5;
      const why  = isCompanion ? "Accepted a companion request" : ride.type === "request" ? "Helped a neighbour" : "Joined a ride";
      await addPoints(pts, why);
      await updateStats({ ridesHelped: 1 });
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={false} tintColor={colors.primary} />}
    >
      {/* ── Greeting + points pill ── */}
      <View style={styles.greetingRow}>
        <View style={styles.greetingBlock}>
          <Text style={[styles.greetingLine, { color: colors.mutedForeground }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.greetingName, { color: colors.foreground }]}>
            {userName || "Neighbor"} 👋
          </Text>
        </View>
        {/* Points badge — taps to profile */}
        <Pressable
          style={styles.pointsBadge}
          onPress={() => router.push("/(tabs)/profile" as any)}
        >
          <MaterialCommunityIcons name="star-circle" size={18} color="#d4a017" />
          <Text style={styles.pointsBadgeTxt}>{points} pts</Text>
        </Pressable>
      </View>

      {/* ── Hero card ── */}
      <View style={[styles.hero, { backgroundColor: colors.primary, borderRadius: colors.radius + 4 }]}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Community is{"\n"}here for you</Text>
          <Text style={styles.heroSub}>
            Ask for a ride or share yours — it only takes a moment
          </Text>
        </View>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons name="car-multiple" size={56} color="rgba(255,255,255,0.2)" />
        </View>
      </View>

      {/* ── Action buttons ── */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        WHAT WOULD YOU LIKE TO DO?
      </Text>

      <View style={styles.actions}>
        <BigActionButton
          label="I Need a Ride"
          sublabel="Ask a neighbor for help"
          icon={<MaterialCommunityIcons name="hand-wave" size={28} color="#fff" />}
          onPress={() => router.push("/request")}
          variant="accent"
        />
        <BigActionButton
          label="I Can Give a Ride"
          sublabel="Share your journey"
          icon={<MaterialCommunityIcons name="car-arrow-right" size={28} color="#fff" />}
          onPress={() => router.push("/offer")}
          variant="primary"
        />
      </View>

      {/* ── Nearby section header ── */}
      <View style={styles.nearbyHeader}>
        <Text style={[styles.nearbyTitle, { color: colors.foreground }]}>Nearby</Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/feed")}
          style={[styles.seeAllPill, { backgroundColor: colors.secondary }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
          <Feather name="arrow-right" size={13} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Pill tab switcher ── */}
      <View style={styles.pillRow}>
        <NearbyPill
          label="Requests"
          icon="hand-wave"
          count={recentRequests.length}
          active={nearbyTab === "requests"}
          activeColor="#e8672a"
          onPress={() => setNearbyTab("requests")}
        />
        <NearbyPill
          label="Available Rides"
          icon="car-arrow-right"
          count={recentOffers.length}
          active={nearbyTab === "offers"}
          activeColor={colors.primary}
          onPress={() => setNearbyTab("offers")}
        />
      </View>

      {/* ── Cards ── */}
      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 24 }} />
      ) : displayed.length === 0 ? (
        <EmptyCard
          icon={nearbyTab === "requests" ? "inbox" : "map"}
          text={nearbyTab === "requests" ? "No ride requests nearby yet" : "No rides available yet"}
          colors={colors}
        />
      ) : (
        displayed.map((ride) => (
          <RideCard
            key={ride.id}
            ride={ride}
            currentUser={userName}
            onAccept={handleAccept}
          />
        ))
      )}
    </ScrollView>
  );
}

// ── Pill tab ──────────────────────────────────────────────────────────────────
function NearbyPill({
  label, icon, count, active, activeColor, onPress,
}: {
  label: string; icon: string; count: number; active: boolean; activeColor: string; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        pillStyles.pill,
        active && { ...pillStyles.pillActive, backgroundColor: activeColor },
        pressed && { opacity: 0.85 },
      ]}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={15}
        color={active ? "#fff" : "#666"}
      />
      <Text style={[pillStyles.txt, active && pillStyles.txtActive]}>{label}</Text>
      {count > 0 && (
        <View style={[pillStyles.badge, active && pillStyles.badgeActive]}>
          <Text style={[pillStyles.badgeTxt, active && pillStyles.badgeTxtActive]}>{count}</Text>
        </View>
      )}
    </Pressable>
  );
}

const pillStyles = StyleSheet.create({
  pill:        { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 11, borderRadius: 999, backgroundColor: "#fff", borderWidth: 1.5, borderColor: "#e0e0e0" },
  pillActive:  { borderColor: "transparent" },
  txt:         { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#666" },
  txtActive:   { color: "#fff" },
  badge:       { backgroundColor: "#eee", borderRadius: 999, minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeActive: { backgroundColor: "rgba(255,255,255,0.28)" },
  badgeTxt:    { fontSize: 10, fontFamily: "Inter_700Bold", color: "#555" },
  badgeTxtActive: { color: "#fff" },
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function SectionHeader({ title, onSeeAll, colors, style }: { title: string; onSeeAll: () => void; colors: any; style?: any }) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      <TouchableOpacity
        onPress={onSeeAll}
        style={[styles.seeAllPill, { backgroundColor: colors.secondary }]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
        <Feather name="arrow-right" size={13} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

function EmptyCard({ icon, text, colors }: { icon: string; text: string; colors: any }) {
  return (
    <View style={[styles.emptyCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
      <Feather name={icon as any} size={26} color={colors.mutedForeground} />
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },

  greetingRow:   { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 },
  greetingBlock: { flex: 1 },
  greetingLine:  { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 2 },
  greetingName:  { fontSize: 34, fontFamily: "Inter_700Bold", letterSpacing: -0.8, lineHeight: 40 },
  pointsBadge:   { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#fff9e8", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: "#fde8a0", marginTop: 6 },
  pointsBadgeTxt:{ fontSize: 13, fontFamily: "Inter_700Bold", color: "#b8860b" },

  hero:        { flexDirection: "row", alignItems: "center", padding: 22, marginBottom: 28, overflow: "hidden" },
  heroContent: { flex: 1 },
  heroTitle:   { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: -0.4, lineHeight: 26, marginBottom: 6 },
  heroSub:     { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.78)", lineHeight: 19 },
  heroIcon:    { marginLeft: 8 },

  sectionLabel:  { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1.2, marginBottom: 16 },
  actions:       { gap: 12, marginBottom: 32 },

  nearbyHeader:  { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  nearbyTitle:   { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  seeAllPill:    { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  seeAllText:    { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  pillRow: { flexDirection: "row", gap: 10, marginBottom: 16 },

  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  sectionTitle:  { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },

  emptyCard:  { alignItems: "center", gap: 10, paddingVertical: 32, paddingHorizontal: 24, borderWidth: 1, marginBottom: 16 },
  emptyText:  { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
});
