import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import Svg, {
  Circle,
  Ellipse,
  Path,
  Rect,
  G,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import RideCard from "@/components/RideCard";
import { useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const MAP_H = Math.round(SCREEN_H * 0.52);

type NearbyTab = "requests" | "offers";

// ── Neighbourhood map ─────────────────────────────────────────────────────────
function HomeMap({ rideCount }: { rideCount: number }) {
  const W = SCREEN_W;
  const H = MAP_H;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const pulseR = pulse.interpolate({ inputRange: [0, 1], outputRange: [18, 34] });
  const pulseO = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] });

  // User dot position
  const UX = W * 0.5;
  const UY = H * 0.54;

  // Nearby ride markers
  const markers = [
    { x: W * 0.18, y: H * 0.3,  icon: "car",    color: "#2d7a4f" },
    { x: W * 0.72, y: H * 0.22, icon: "car",    color: "#2d7a4f" },
    { x: W * 0.85, y: H * 0.44, icon: "car",    color: "#2d7a4f" },
    { x: W * 0.28, y: H * 0.58, icon: "hand",   color: "#e8672a" },
    { x: W * 0.78, y: H * 0.62, icon: "hand",   color: "#e8672a" },
    { x: W * 0.55, y: H * 0.18, icon: "car",    color: "#2d7a4f" },
  ].slice(0, Math.max(3, rideCount));

  return (
    <View style={{ width: W, height: H }}>
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="mapBg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#daeee4" />
            <Stop offset="1" stopColor="#cde8d8" />
          </LinearGradient>
        </Defs>

        {/* Background */}
        <Rect x="0" y="0" width={W} height={H} fill="url(#mapBg)" />

        {/* Parks / green blocks */}
        <Rect x={W*0.02}  y={H*0.05} width={W*0.22} height={H*0.18} rx="6" fill="#a8d5b5" opacity="0.7" />
        <Rect x={W*0.68}  y={H*0.08} width={W*0.18} height={H*0.14} rx="6" fill="#a8d5b5" opacity="0.7" />
        <Rect x={W*0.3}   y={H*0.72} width={W*0.15} height={H*0.12} rx="6" fill="#a8d5b5" opacity="0.6" />

        {/* Building blocks */}
        <Rect x={W*0.04}  y={H*0.3}  width={W*0.1}  height={H*0.12} rx="3" fill="#c8ddd0" opacity="0.6" />
        <Rect x={W*0.16}  y={H*0.28} width={W*0.08} height={H*0.09} rx="3" fill="#b8cfc7" opacity="0.6" />
        <Rect x={W*0.6}   y={H*0.3}  width={W*0.12} height={H*0.14} rx="3" fill="#c8ddd0" opacity="0.6" />
        <Rect x={W*0.78}  y={H*0.55} width={W*0.09} height={H*0.1}  rx="3" fill="#b8cfc7" opacity="0.6" />
        <Rect x={W*0.06}  y={H*0.62} width={W*0.11} height={H*0.14} rx="3" fill="#c8ddd0" opacity="0.55" />

        {/* Horizontal streets */}
        <Rect x="0" y={H*0.15} width={W} height={10} fill="#fff" opacity="0.7" />
        <Rect x="0" y={H*0.37} width={W} height={10} fill="#fff" opacity="0.7" />
        <Rect x="0" y={H*0.58} width={W} height={10} fill="#fff" opacity="0.7" />
        <Rect x="0" y={H*0.76} width={W} height={8}  fill="#fff" opacity="0.6" />

        {/* Vertical streets */}
        <Rect x={W*0.14} y="0" width={10} height={H} fill="#fff" opacity="0.7" />
        <Rect x={W*0.38} y="0" width={10} height={H} fill="#fff" opacity="0.7" />
        <Rect x={W*0.62} y="0" width={10} height={H} fill="#fff" opacity="0.7" />
        <Rect x={W*0.84} y="0" width={10} height={H} fill="#fff" opacity="0.65" />

        {/* Street labels */}
        {([
          { x: W*0.17, y: H*0.12,  label: "Oak St" },
          { x: W*0.42, y: H*0.12,  label: "Maple Ave" },
          { x: W*0.65, y: H*0.12,  label: "High St" },
          { x: W*0.04, y: H*0.34,  label: "Mill Rd" },
          { x: W*0.04, y: H*0.55,  label: "Park Ln" },
        ] as { x:number; y:number; label:string }[]).map((s) => (
          <G key={s.label}>
            <Rect x={s.x-2} y={s.y-11} width={s.label.length*6.5} height={14} rx="3" fill="rgba(255,255,255,0.75)" />
          </G>
        ))}
      </Svg>

      {/* Street label text (native layer) */}
      {[
        { x: W*0.17, y: H*0.10,  label: "Oak St" },
        { x: W*0.42, y: H*0.10,  label: "Maple Ave" },
        { x: W*0.65, y: H*0.10,  label: "High St" },
        { x: W*0.03, y: H*0.32,  label: "Mill Rd", rotate: true },
        { x: W*0.03, y: H*0.53,  label: "Park Ln", rotate: true },
      ].map((s) => (
        <Text
          key={s.label}
          style={[
            styles.streetLabel,
            { position: "absolute", left: s.x, top: s.y },
          ]}
        >
          {s.label}
        </Text>
      ))}

      {/* Ride markers */}
      {markers.map((m, i) => (
        <View
          key={i}
          style={[
            styles.marker,
            { left: m.x - 20, top: m.y - 20, borderColor: m.color },
          ]}
        >
          <MaterialCommunityIcons
            name={m.icon === "car" ? "car-side" : "hand-wave"}
            size={18}
            color={m.color}
          />
        </View>
      ))}

      {/* Pulsing ring (Animated) */}
      <Animated.View
        style={[
          styles.pulse,
          {
            left: UX - 34,
            top: UY - 34,
            width: 68,
            height: 68,
            borderRadius: 34,
            opacity: pulseO,
          },
        ]}
      />

      {/* User dot */}
      <View style={[styles.userDot, { left: UX - 11, top: UY - 11 }]}>
        <View style={styles.userDotInner} />
      </View>

      {/* Location label overlay (top-center) */}
      <View style={styles.locationBar}>
        <MaterialCommunityIcons name="navigation" size={14} color="#2d7a4f" />
        <Text style={styles.locationBarText}>Your location</Text>
      </View>
    </View>
  );
}

// ── Home screen ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides, acceptRide, isLoading } = useRides();
  const { userName, points, addPoints, updateStats } = useUser();
  const [nearbyTab, setNearbyTab] = useState<NearbyTab>("requests");

  const recentRequests = rides.filter((r) => r.type === "request").slice(0, 3);
  const recentOffers   = rides.filter((r) => r.type === "offer").slice(0, 3);
  const displayed      = nearbyTab === "requests" ? recentRequests : recentOffers;

  const handleAccept = async (rideId: string) => {
    const ride = rides.find((r) => r.id === rideId);
    await acceptRide(rideId, userName);
    if (ride) {
      const isCompanion = ride.wantsCompanion;
      const pts = isCompanion ? 20 : ride.type === "request" ? 10 : 5;
      const why = isCompanion
        ? "Accepted a companion request"
        : ride.type === "request"
        ? "Helped a neighbour"
        : "Joined a ride";
      await addPoints(pts, why);
      await updateStats({ ridesHelped: 1 });
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 88;

  return (
    <View style={{ flex: 1, backgroundColor: "#cde8d8" }}>
      {/* ── Map layer ── */}
      <View style={styles.mapWrap}>
        <HomeMap rideCount={rides.length} />

        {/* Points badge floating top-right on map */}
        <Pressable
          style={[styles.pointsBadge, { top: topPad + 12 }]}
          onPress={() => router.push("/(tabs)/profile" as any)}
        >
          <MaterialCommunityIcons name="star-circle" size={16} color="#d4a017" />
          <Text style={styles.pointsBadgeTxt}>{points} pts</Text>
        </Pressable>
      </View>

      {/* ── Bottom sheet ── */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Greeting */}
        <Text style={styles.greeting}>
          Hello, {userName || "Neighbour"}! 👋
        </Text>

        {/* Action cards */}
        <View style={styles.cardRow}>
          <TouchableOpacity
            style={[styles.actionCard, styles.actionCardLeft]}
            onPress={() => router.push("/request")}
            activeOpacity={0.88}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: "#fff0e8" }]}>
              <MaterialCommunityIcons name="hand-wave" size={32} color="#e8672a" />
            </View>
            <Text style={styles.actionTitle}>Need a Ride</Text>
            <Text style={styles.actionSub}>Ask a neighbour for help</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, styles.actionCardRight]}
            onPress={() => router.push("/offer")}
            activeOpacity={0.88}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: "#e6f5ed" }]}>
              <MaterialCommunityIcons name="car-arrow-right" size={32} color="#2d7a4f" />
            </View>
            <Text style={styles.actionTitle}>Give a Ride</Text>
            <Text style={styles.actionSub}>Share your journey</Text>
          </TouchableOpacity>
        </View>

        {/* Search bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => router.push("/request")}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="magnify" size={20} color="#2d7a4f" />
          <Text style={styles.searchPlaceholder}>Where are you going?</Text>
        </TouchableOpacity>

        {/* ── Nearby section ── */}
        <View style={styles.nearbyHeader}>
          <Text style={styles.nearbyTitle}>Nearby</Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/feed")}
            style={styles.seeAllPill}
          >
            <Text style={styles.seeAllText}>See all</Text>
            <Feather name="arrow-right" size={13} color="#2d7a4f" />
          </TouchableOpacity>
        </View>

        {/* Pill switcher */}
        <View style={styles.pillRow}>
          <NearbyPill
            label="Requests"
            icon="hand-wave"
            count={recentRequests.length}
            active={nearbyTab === "requests"}
            onPress={() => setNearbyTab("requests")}
          />
          <NearbyPill
            label="Available Rides"
            icon="car-arrow-right"
            count={recentOffers.length}
            active={nearbyTab === "offers"}
            onPress={() => setNearbyTab("offers")}
          />
        </View>

        {/* Cards */}
        {isLoading ? null : displayed.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="inbox" size={24} color="#a0a0a0" />
            <Text style={styles.emptyText}>
              {nearbyTab === "requests"
                ? "No ride requests nearby yet"
                : "No rides available yet"}
            </Text>
          </View>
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
    </View>
  );
}

// ── Pill ──────────────────────────────────────────────────────────────────────
function NearbyPill({
  label, icon, count, active, onPress,
}: {
  label: string; icon: string; count: number; active: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        active && styles.pillActive,
        pressed && { opacity: 0.85 },
      ]}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={14}
        color={active ? "#fff" : "#666"}
      />
      <Text style={[styles.pillTxt, active && styles.pillTxtActive]}>
        {label}
      </Text>
      {count > 0 && (
        <View style={[styles.pillBadge, active && styles.pillBadgeActive]}>
          <Text style={[styles.pillBadgeTxt, active && styles.pillBadgeTxtActive]}>
            {count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  mapWrap: { width: SCREEN_W, height: MAP_H },

  streetLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    color: "#4a7a5a",
    backgroundColor: "rgba(255,255,255,0.75)",
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 3,
  },

  marker: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },

  pulse: {
    position: "absolute",
    backgroundColor: "#4a9eff",
  },
  userDot: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
  },
  userDotInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#4a9eff",
  },

  locationBar: {
    position: "absolute",
    top: Platform.OS === "web" ? 80 : 60,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  locationBarText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#2b2b2b",
  },

  pointsBadge: {
    position: "absolute",
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#fff9e8",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#fde8a0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  pointsBadgeTxt: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#b8860b",
  },

  /* Bottom sheet */
  sheet: {
    flex: 1,
    backgroundColor: "#f5f8f5",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    marginTop: -26,
    paddingHorizontal: 20,
  },

  handle: {
    width: 38,
    height: 4,
    backgroundColor: "#d0d0d0",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 18,
  },

  greeting: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#1a1a1a",
    letterSpacing: -0.5,
    marginBottom: 18,
  },

  cardRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  actionCardLeft: {},
  actionCardRight: {},
  actionIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  actionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#888",
    lineHeight: 17,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  searchPlaceholder: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#aaa",
    flex: 1,
  },

  nearbyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  nearbyTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#1a1a1a",
    letterSpacing: -0.3,
  },
  seeAllPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#e6f5ed",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  seeAllText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#2d7a4f",
  },

  pillRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  pill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
  },
  pillActive: { backgroundColor: "#3d3d3d", borderColor: "transparent" },
  pillTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#666" },
  pillTxtActive: { color: "#fff" },
  pillBadge: {
    backgroundColor: "#eee",
    borderRadius: 999,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  pillBadgeActive: { backgroundColor: "rgba(255,255,255,0.25)" },
  pillBadgeTxt: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#555" },
  pillBadgeTxtActive: { color: "#fff" },

  emptyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#a0a0a0",
    flex: 1,
  },
});
