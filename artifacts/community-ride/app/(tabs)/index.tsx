import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import Svg, {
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
  KeyboardAvoidingView,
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

import { useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// How tall the sheet is when collapsed (handle + greeting + cards + search)
// COLLAPSED_H is computed dynamically in the component to include bottom safe area
// How tall the sheet is when expanded
const EXPANDED_H  = Math.round(SCREEN_H * 0.82);

// ── Neighbourhood map (full-screen background) ────────────────────────────────
function HomeMap({ rideCount }: { rideCount: number }) {
  const W = SCREEN_W;
  const H = SCREEN_H;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, easing: Easing.out(Easing.ease), useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration: 1200, easing: Easing.in(Easing.ease),  useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const pulseO = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] });

  const UX = W * 0.5;
  const UY = H * 0.44;

  const markers = [
    { x: W * 0.18, y: H * 0.18, icon: "car",  color: "#2d7a4f" },
    { x: W * 0.72, y: H * 0.14, icon: "car",  color: "#2d7a4f" },
    { x: W * 0.85, y: H * 0.30, icon: "car",  color: "#2d7a4f" },
    { x: W * 0.28, y: H * 0.38, icon: "hand", color: "#e8672a" },
    { x: W * 0.78, y: H * 0.40, icon: "hand", color: "#e8672a" },
    { x: W * 0.55, y: H * 0.10, icon: "car",  color: "#2d7a4f" },
  ].slice(0, Math.max(3, rideCount));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="mapBg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#daeee4" />
            <Stop offset="1" stopColor="#cde8d8" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={W} height={H} fill="url(#mapBg)" />
        {/* Parks */}
        <Rect x={W*0.02}  y={H*0.04} width={W*0.22} height={H*0.12} rx="6" fill="#a8d5b5" opacity="0.7" />
        <Rect x={W*0.68}  y={H*0.05} width={W*0.18} height={H*0.10} rx="6" fill="#a8d5b5" opacity="0.7" />
        <Rect x={W*0.3}   y={H*0.50} width={W*0.15} height={H*0.08} rx="6" fill="#a8d5b5" opacity="0.6" />
        {/* Buildings */}
        <Rect x={W*0.04}  y={H*0.20} width={W*0.10} height={H*0.09} rx="3" fill="#c8ddd0" opacity="0.6" />
        <Rect x={W*0.16}  y={H*0.19} width={W*0.08} height={H*0.07} rx="3" fill="#b8cfc7" opacity="0.6" />
        <Rect x={W*0.6}   y={H*0.20} width={W*0.12} height={H*0.10} rx="3" fill="#c8ddd0" opacity="0.6" />
        <Rect x={W*0.78}  y={H*0.37} width={W*0.09} height={H*0.08} rx="3" fill="#b8cfc7" opacity="0.6" />
        {/* Streets H */}
        <Rect x="0" y={H*0.10} width={W} height={10} fill="#fff" opacity="0.7" />
        <Rect x="0" y={H*0.25} width={W} height={10} fill="#fff" opacity="0.7" />
        <Rect x="0" y={H*0.40} width={W} height={10} fill="#fff" opacity="0.7" />
        <Rect x="0" y={H*0.55} width={W} height={8}  fill="#fff" opacity="0.6" />
        {/* Streets V */}
        <Rect x={W*0.14} y="0" width={10} height={H} fill="#fff" opacity="0.7" />
        <Rect x={W*0.38} y="0" width={10} height={H} fill="#fff" opacity="0.7" />
        <Rect x={W*0.62} y="0" width={10} height={H} fill="#fff" opacity="0.7" />
        <Rect x={W*0.84} y="0" width={10} height={H} fill="#fff" opacity="0.65" />
      </Svg>

      {/* Street labels */}
      {[
        { x: W*0.17, y: H*0.07, label: "Oak St" },
        { x: W*0.42, y: H*0.07, label: "Maple Ave" },
        { x: W*0.65, y: H*0.07, label: "High St" },
        { x: W*0.02, y: H*0.21, label: "Mill Rd" },
        { x: W*0.02, y: H*0.36, label: "Park Ln" },
      ].map((s) => (
        <Text key={s.label} style={[mapStyles.streetLabel, { left: s.x, top: s.y }]}>
          {s.label}
        </Text>
      ))}

      {/* Ride markers */}
      {markers.map((m, i) => (
        <View key={i} style={[mapStyles.marker, { left: m.x - 20, top: m.y - 20, borderColor: m.color }]}>
          <MaterialCommunityIcons name={m.icon === "car" ? "car-side" : "hand-wave"} size={18} color={m.color} />
        </View>
      ))}

      {/* Pulse */}
      <Animated.View style={[mapStyles.pulse, { left: UX - 34, top: UY - 34, opacity: pulseO }]} />

      {/* User dot */}
      <View style={[mapStyles.userDot, { left: UX - 11, top: UY - 11 }]}>
        <View style={mapStyles.userDotInner} />
      </View>

      {/* Location pill */}
      <View style={mapStyles.locationBar}>
        <MaterialCommunityIcons name="navigation" size={14} color="#2d7a4f" />
        <Text style={mapStyles.locationBarText}>Your location</Text>
      </View>
    </View>
  );
}

const mapStyles = StyleSheet.create({
  streetLabel: {
    position: "absolute",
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
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#fff", borderWidth: 2,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  pulse: {
    position: "absolute",
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: "#4a9eff",
  },
  userDot: {
    position: "absolute",
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: "#fff",
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4, elevation: 6,
  },
  userDotInner: {
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: "#4a9eff",
  },
  locationBar: {
    position: "absolute",
    top: Platform.OS === "web" ? 80 : 60,
    alignSelf: "center",
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 999,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
  },
  locationBarText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#2b2b2b" },
});

// ── Quick form ────────────────────────────────────────────────────────────────
type Mode = "request" | "offer";

const TIME_OPTS = ["Now", "30 min", "1 hr", "Tomorrow"];

function QuickForm({ mode, onClose, onSubmit }: { mode: Mode; onClose: () => void; onSubmit: (data: any) => void }) {
  const [from, setFrom]       = useState("Your location");
  const [to, setTo]           = useState("");
  const [timeIdx, setTimeIdx] = useState(0);
  const [seats, setSeats]     = useState(2);

  const isRequest = mode === "request";

  const handleSubmit = () => {
    if (!to.trim()) return;
    onSubmit({ from: from.trim() || "Your location", to: to.trim(), time: TIME_OPTS[timeIdx], seats });
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      {/* Header */}
      <View style={qf.header}>
        <TouchableOpacity onPress={onClose} style={qf.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="arrow-left" size={22} color="#333" />
        </TouchableOpacity>
        <Text style={qf.headerTitle}>
          {isRequest ? "Need a Ride" : "Give a Ride"}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      {/* From */}
      <Text style={qf.label}>From</Text>
      <View style={qf.inputRow}>
        <MaterialCommunityIcons name="map-marker" size={18} color="#2d7a4f" />
        <TextInput
          style={qf.input}
          value={from}
          onChangeText={setFrom}
          placeholder="Starting point"
          placeholderTextColor="#bbb"
        />
      </View>

      {/* To */}
      <Text style={qf.label}>To</Text>
      <View style={qf.inputRow}>
        <MaterialCommunityIcons name="map-marker-outline" size={18} color="#e8672a" />
        <TextInput
          style={qf.input}
          value={to}
          onChangeText={setTo}
          placeholder={isRequest ? "Where are you going?" : "Destination"}
          placeholderTextColor="#bbb"
          autoFocus
        />
      </View>

      {/* Time (request) or Seats (offer) */}
      {isRequest ? (
        <>
          <Text style={qf.label}>When?</Text>
          <View style={qf.pillRow}>
            {TIME_OPTS.map((t, i) => (
              <Pressable
                key={t}
                style={[qf.timePill, timeIdx === i && qf.timePillActive]}
                onPress={() => setTimeIdx(i)}
              >
                <Text style={[qf.timePillTxt, timeIdx === i && qf.timePillTxtActive]}>{t}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <>
          <Text style={qf.label}>Seats available</Text>
          <View style={qf.pillRow}>
            {[1, 2, 3, 4].map((n) => (
              <Pressable
                key={n}
                style={[qf.timePill, seats === n && qf.timePillActive]}
                onPress={() => setSeats(n)}
              >
                <Text style={[qf.timePillTxt, seats === n && qf.timePillTxtActive]}>{n}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {/* Submit */}
      <TouchableOpacity
        style={[qf.submitBtn, !to.trim() && { opacity: 0.45 }]}
        onPress={handleSubmit}
        disabled={!to.trim()}
        activeOpacity={0.82}
      >
        <MaterialCommunityIcons
          name={isRequest ? "hand-wave" : "car-arrow-right"}
          size={20} color="#fff"
        />
        <Text style={qf.submitTxt}>
          {isRequest ? "Request Ride" : "Post Ride"}
        </Text>
      </TouchableOpacity>

      {/* More options */}
      <TouchableOpacity
        style={qf.moreLink}
        onPress={() => { onClose(); router.push(isRequest ? "/request" : "/offer"); }}
      >
        <Text style={qf.moreLinkTxt}>More options</Text>
        <MaterialCommunityIcons name="arrow-right" size={14} color="#2d7a4f" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const qf = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20, paddingTop: 4,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#f0f0f0",
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18, fontFamily: "Inter_700Bold", color: "#1a1a1a",
  },
  label: {
    fontSize: 12, fontFamily: "Inter_600SemiBold",
    color: "#888", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.6,
  },
  inputRow: {
    flexDirection: "row", alignItems: "center",
    gap: 10, backgroundColor: "#f0f4f0",
    borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 12, marginBottom: 16,
  },
  input: {
    flex: 1, fontSize: 15, fontFamily: "Inter_400Regular",
    color: "#1a1a1a",
    ...(Platform.OS === "web" ? { outlineStyle: "none" } as any : {}),
  },
  pillRow: { flexDirection: "row", gap: 8, marginBottom: 20, flexWrap: "wrap" },
  timePill: {
    paddingHorizontal: 18, paddingVertical: 9,
    borderRadius: 999, borderWidth: 1.5, borderColor: "#e0e0e0",
    backgroundColor: "#fff",
  },
  timePillActive: { backgroundColor: "#2d7a4f", borderColor: "transparent" },
  timePillTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#555" },
  timePillTxtActive: { color: "#fff" },
  submitBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, backgroundColor: "#2d7a4f",
    borderRadius: 999, paddingVertical: 16, marginBottom: 12,
  },
  submitTxt: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  moreLink: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4,
  },
  moreLinkTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#2d7a4f" },
});

// ── Home screen ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const insets  = useSafeAreaInsets();
  const { rides, addRide } = useRides();
  const { userName, points, addPoints, updateStats } = useUser();

  const [mode, setMode] = useState<null | Mode>(null);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  const topPad      = Platform.OS === "web" ? 67 : insets.top;
  // Content height + extra room for tab bar (web ≈ 67 px, native ≈ insets.bottom + tab 49 px)
  const tabBarH     = Platform.OS === "web" ? 67 : insets.bottom + 49;
  const COLLAPSED_H = 240 + tabBarH;

  const openSheet = (m: Mode) => {
    setMode(m);
    Animated.spring(sheetAnim, {
      toValue: 1, tension: 60, friction: 12, useNativeDriver: false,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(sheetAnim, {
      toValue: 0, duration: 280,
      easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start(() => setMode(null));
  };

  const handleSubmit = async (data: { from: string; to: string; time: string; seats: number }) => {
    const isRequest = mode === "request";
    const today = new Date();
    const dateStr = today.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

    let timeStr = data.time === "Now"
      ? today.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
      : data.time;

    await addRide({
      type: isRequest ? "request" : "offer",
      authorName: userName,
      from: data.from,
      to: data.to,
      date: dateStr,
      time: timeStr,
      seats: isRequest ? undefined : data.seats,
    });

    const pts = isRequest ? 5 : 5;
    await addPoints(pts, isRequest ? "Posted a ride request" : "Offered a ride");
    await updateStats({ ridesOffered: isRequest ? 0 : 1 });
    closeSheet();
    router.push("/(tabs)/feed");
  };

  const sheetHeight = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLLAPSED_H, EXPANDED_H + tabBarH],
  });

  return (
    <View style={{ flex: 1 }}>
      {/* ── Full-screen map ── */}
      <HomeMap rideCount={rides.length} />

      {/* Points badge */}
      <Pressable
        style={[styles.pointsBadge, { top: topPad + 12 }]}
        onPress={() => router.push("/(tabs)/profile" as any)}
      >
        <MaterialCommunityIcons name="star-circle" size={16} color="#d4a017" />
        <Text style={styles.pointsBadgeTxt}>{points} pts</Text>
      </Pressable>

      {/* ── Animated bottom sheet ── */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kavWrap}
        pointerEvents="box-none"
      >
        <Animated.View style={[styles.sheet, { height: sheetHeight, paddingBottom: tabBarH + 8 }]}>

          {/* Drag handle — always visible, tap to collapse */}
          <TouchableOpacity
            style={styles.handleWrap}
            onPress={mode ? closeSheet : undefined}
            activeOpacity={mode ? 0.6 : 1}
          >
            <View style={styles.handle} />
          </TouchableOpacity>

          {/* ── Collapsed content ── */}
          {!mode && (
            <>
              <Text style={styles.greeting}>
                Hello, {userName || "Neighbour"}! 👋
              </Text>

              <View style={styles.cardRow}>
                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={() => openSheet("request")}
                  activeOpacity={0.88}
                >
                  <View style={[styles.actionIconWrap, { backgroundColor: "#fff0e8" }]}>
                    <MaterialCommunityIcons name="hand-wave" size={26} color="#e8672a" />
                  </View>
                  <Text style={styles.actionTitle}>Need a Ride</Text>
                  <Text style={styles.actionSub}>Ask a neighbour for help</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={() => openSheet("offer")}
                  activeOpacity={0.88}
                >
                  <View style={[styles.actionIconWrap, { backgroundColor: "#e6f5ed" }]}>
                    <MaterialCommunityIcons name="car-arrow-right" size={26} color="#2d7a4f" />
                  </View>
                  <Text style={styles.actionTitle}>Give a Ride</Text>
                  <Text style={styles.actionSub}>Share your journey</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.searchBar, { marginTop: 10 }]}
                onPress={() => openSheet("request")}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="magnify" size={20} color="#2d7a4f" />
                <Text style={styles.searchPlaceholder}>Where are you going?</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ── Expanded quick form ── */}
          {mode && (
            <QuickForm
              mode={mode}
              onClose={closeSheet}
              onSubmit={handleSubmit}
            />
          )}

        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  pointsBadge: {
    position: "absolute",
    right: 16,
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "#fff9e8",
    borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: "#fde8a0",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 6, elevation: 4,
  },
  pointsBadgeTxt: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#b8860b" },

  kavWrap: {
    position: "absolute", bottom: 0, left: 0, right: 0,
  },

  sheet: {
    backgroundColor: "#f5f8f5",
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.10, shadowRadius: 12, elevation: 12,
    overflow: "hidden",
  },

  handleWrap: { alignItems: "center", paddingVertical: 8 },
  handle: {
    width: 36, height: 4,
    backgroundColor: "#d0d0d0", borderRadius: 2,
  },

  greeting: {
    fontSize: 22, fontFamily: "Inter_700Bold", color: "#1a1a1a",
    letterSpacing: -0.3, marginBottom: 10,
  },

  cardRow: { flexDirection: "row", gap: 10, marginBottom: 0 },
  actionCard: {
    flex: 1, backgroundColor: "#fff",
    borderRadius: 16, padding: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  actionIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  actionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#1a1a1a", marginBottom: 2 },
  actionSub:   { fontSize: 11, fontFamily: "Inter_400Regular", color: "#888", lineHeight: 15 },

  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#fff", borderRadius: 999,
    paddingHorizontal: 16, paddingVertical: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  searchPlaceholder: {
    fontSize: 14, fontFamily: "Inter_400Regular", color: "#aaa", flex: 1,
  },
});
