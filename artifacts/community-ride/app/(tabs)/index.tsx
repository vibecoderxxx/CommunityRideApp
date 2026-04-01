import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import Svg, { Circle, Ellipse, Path, Rect, G } from "react-native-svg";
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

      {/* ── Hero banner ── */}
      <View style={[styles.hero, { borderRadius: colors.radius + 4 }]}>
        <View style={styles.heroBgCircle} />
        <View style={styles.heroContent}>
          <View style={styles.heroTagPill}>
            <Text style={styles.heroTag}>🌿 Community Ride</Text>
          </View>
          <Text style={styles.heroTitle}>Getting there,{"\n"}together</Text>
          <Text style={styles.heroSub}>
            Your neighbours are here to help — ask or offer a ride today
          </Text>
        </View>
        <View style={styles.heroIllustration}>
          <HeroIllustration />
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

function HeroIllustration() {
  return (
    <Svg width={132} height={148} viewBox="0 0 132 148">
      {/* Sky */}
      <Rect x="0" y="0" width="132" height="95" fill="#d6f0e4" />

      {/* Sun */}
      <Circle cx="110" cy="20" r="15" fill="#ffd166" opacity="0.9" />
      <G stroke="#ffd166" strokeWidth="1.8" opacity="0.55" strokeLinecap="round">
        <Path d="M110 1 L110 5" />
        <Path d="M110 35 L110 39" />
        <Path d="M91 20 L87 20" />
        <Path d="M129 20 L133 20" />
        <Path d="M96 6 L93 9" />
        <Path d="M124 34 L121 31" />
        <Path d="M124 6 L121 9" />
        <Path d="M96 34 L93 31" />
      </G>

      {/* Clouds */}
      <G opacity="0.88">
        <Circle cx="22" cy="24" r="9" fill="white" />
        <Circle cx="33" cy="19" r="11" fill="white" />
        <Circle cx="44" cy="24" r="8" fill="white" />
      </G>
      <G opacity="0.65">
        <Circle cx="65" cy="31" r="5.5" fill="white" />
        <Circle cx="74" cy="28" r="6.5" fill="white" />
        <Circle cx="83" cy="31" r="5" fill="white" />
      </G>

      {/* Hills */}
      <Path d="M0 88 Q32 68 66 78 Q100 88 132 72 L132 148 L0 148 Z" fill="#52986a" />
      <Path d="M0 100 Q38 90 70 96 Q104 102 132 92 L132 148 L0 148 Z" fill="#3d7c55" />

      {/* Road */}
      <Rect x="0" y="104" width="132" height="18" fill="#7eaa90" />
      {/* Road centre dashes */}
      <Rect x="8"  y="112" width="14" height="2" rx="1" fill="rgba(255,255,255,0.55)" />
      <Rect x="31" y="112" width="14" height="2" rx="1" fill="rgba(255,255,255,0.55)" />
      <Rect x="54" y="112" width="14" height="2" rx="1" fill="rgba(255,255,255,0.55)" />
      <Rect x="77" y="112" width="14" height="2" rx="1" fill="rgba(255,255,255,0.55)" />
      <Rect x="100" y="112" width="14" height="2" rx="1" fill="rgba(255,255,255,0.55)" />

      {/* Tree trunk */}
      <Rect x="8" y="80" width="5" height="26" rx="2" fill="#7a5c3a" />
      {/* Tree canopy layers */}
      <Circle cx="10" cy="68" r="14" fill="#2d6e44" />
      <Circle cx="4"  cy="74" r="10" fill="#2d6e44" />
      <Circle cx="17" cy="74" r="11" fill="#389658" />

      {/* Car shadow */}
      <Ellipse cx="74" cy="109" rx="32" ry="5" fill="rgba(0,0,0,0.12)" />

      {/* Car body */}
      <Rect x="42" y="88" width="68" height="22" rx="7" fill="#2d7a4f" />
      {/* Car cabin */}
      <Rect x="50" y="76" width="48" height="22" rx="7" fill="#236140" />
      {/* Windscreen */}
      <Rect x="54" y="79" width="17" height="14" rx="3" fill="#a8d8c0" opacity="0.85" />
      {/* Rear window */}
      <Rect x="75" y="79" width="16" height="14" rx="3" fill="#a8d8c0" opacity="0.85" />
      {/* Driver head in windscreen */}
      <Circle cx="62" cy="82" r="5" fill="#1c4f34" opacity="0.5" />
      {/* Headlights */}
      <Rect x="107" y="94" width="6" height="4" rx="1.5" fill="#ffeaa7" />
      {/* Rear lights */}
      <Rect x="40" y="94" width="5" height="4" rx="1.5" fill="#e85d5d" />
      {/* Wheels */}
      <Circle cx="60" cy="108" r="9" fill="#1a1a1a" />
      <Circle cx="60" cy="108" r="5" fill="#444" />
      <Circle cx="60" cy="108" r="2" fill="#777" />
      <Circle cx="95" cy="108" r="9" fill="#1a1a1a" />
      <Circle cx="95" cy="108" r="5" fill="#444" />
      <Circle cx="95" cy="108" r="2" fill="#777" />

      {/* Person waving outside car (right side) */}
      {/* Head */}
      <Circle cx="120" cy="84" r="7.5" fill="#f4a26c" />
      {/* Hair */}
      <Path d="M113 82 Q120 74 127 82" fill="#5a3a1a" />
      {/* Body */}
      <Rect x="114" y="91" width="12" height="14" rx="5" fill="#e8672a" />
      {/* Waving arm */}
      <Path d="M126 93 Q132 85 129 78" stroke="#f4a26c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* Still arm */}
      <Path d="M114 93 L109 100" stroke="#e8672a" strokeWidth="3.5" strokeLinecap="round" />
      {/* Legs */}
      <Path d="M117 105 L115 118" stroke="#c45520" strokeWidth="3.5" strokeLinecap="round" />
      <Path d="M122 105 L124 118" stroke="#c45520" strokeWidth="3.5" strokeLinecap="round" />

      {/* Floating heart */}
      <Path
        d="M68 60 C68 57.5 64.5 54 61 57 C57.5 54 54 57.5 54 60 C54 63.5 61 69 61 69 C61 69 68 63.5 68 60 Z"
        fill="#e8672a"
        opacity="0.85"
      />
    </Svg>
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

  hero:            { flexDirection: "row", alignItems: "center", backgroundColor: "#e6f5ed", marginBottom: 28, overflow: "hidden", minHeight: 156 },
  heroBgCircle:    { position: "absolute", width: 220, height: 220, borderRadius: 110, backgroundColor: "#2d7a4f", opacity: 0.06, right: -70, top: -50 },
  heroContent:     { flex: 1, paddingVertical: 20, paddingLeft: 20, paddingRight: 8 },
  heroTagPill:     { backgroundColor: "#c3e6d2", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: "flex-start", marginBottom: 10 },
  heroTag:         { fontSize: 11, fontFamily: "Inter_700Bold", color: "#1f5a39", letterSpacing: 0.3 },
  heroTitle:       { fontSize: 20, fontFamily: "Inter_700Bold", color: "#1a3f2b", letterSpacing: -0.4, lineHeight: 26, marginBottom: 7 },
  heroSub:         { fontSize: 12, fontFamily: "Inter_400Regular", color: "#3d6b4f", lineHeight: 17 },
  heroIllustration:{ width: 132, alignItems: "flex-end" },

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
