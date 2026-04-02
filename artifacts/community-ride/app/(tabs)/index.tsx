import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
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

import HomeMap from "@/components/HomeMap";
import { useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";


// ── Quick form (2-step flow) ──────────────────────────────────────────────────
type Mode = "request" | "offer";

const PLACES = [
  "Your location", "Market Square", "Community Centre", "Mill Road",
  "Park Lane", "High Street", "Oak Street", "Maple Avenue", "Town Hall",
  "Library", "Medical Centre", "Supermarket", "Church Lane",
  "Station Road", "School", "Sports Ground",
];

const COMPANION_OPTS = [
  { id: "sit",     label: "Sit with me",   icon: "seat" },
  { id: "shop",    label: "Help me shop",  icon: "cart-outline" },
  { id: "medical", label: "Medical visit", icon: "hospital-box-outline" },
  { id: "other",   label: "Other",         icon: "dots-horizontal-circle-outline" },
] as const;

const HOURS = Array.from({ length: 17 }, (_, i) => {
  const h = i + 6;
  if (h < 12) return `${h} AM`;
  if (h === 12) return `12 PM`;
  return `${h - 12} PM`;
});
const MINUTES = ["00", "15", "30", "45"];

function buildDates() {
  const out: { label: string; short: string; full: string }[] = [];
  const now = new Date();
  for (let d = 0; d < 7; d++) {
    const dt = new Date(now);
    dt.setDate(now.getDate() + d);
    const label = d === 0 ? "Today" : d === 1 ? "Tomorrow"
      : dt.toLocaleDateString("en-GB", { weekday: "short" });
    const short = dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const full  = dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    out.push({ label, short, full });
  }
  return out;
}
const DATES = buildDates();

// ── Location field with autocomplete dropdown ─────────────────────────────────
function LocationField({
  label, iconName, iconColor, value, onChange, placeholder, autoFocus, error,
}: {
  label: string; iconName: string; iconColor: string;
  value: string; onChange: (v: string) => void;
  placeholder: string; autoFocus?: boolean; error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ]       = useState(value);

  const suggestions = PLACES.filter(
    (p) => p.toLowerCase().includes(q.toLowerCase()) && p !== q
  ).slice(0, 5);

  const pick = (p: string) => { setQ(p); onChange(p); setOpen(false); };

  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={qf.label}>{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        style={[
          qf.inputRow,
          open && { borderColor: "#2d7a4f", borderWidth: 1.5 },
          error && !open && { borderColor: "#e8672a", borderWidth: 1.5 },
        ]}
      >
        <MaterialCommunityIcons name={iconName as any} size={17} color={error && !open ? "#e8672a" : iconColor} />
        <TextInput
          style={qf.input}
          value={q}
          onChangeText={(t) => { setQ(t); onChange(t); setOpen(true); }}
          placeholder={placeholder}
          placeholderTextColor="#bbb"
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 220)}
          autoFocus={autoFocus}
        />
        {q.length > 0 && (
          <Pressable onPress={() => { setQ(""); onChange(""); setOpen(true); }}>
            <MaterialCommunityIcons name="close-circle" size={15} color="#ccc" />
          </Pressable>
        )}
      </Pressable>
      {open && suggestions.length > 0 && (
        <View style={qf.dropdown}>
          {suggestions.map((s) => (
            <Pressable key={s} style={qf.dropdownItem} onPress={() => pick(s)}>
              <MaterialCommunityIcons name="map-marker-outline" size={14} color="#888" />
              <Text style={qf.dropdownTxt}>{s}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {error && !open && (
        <Text style={{ color: "#e8672a", fontSize: 11, marginTop: 4, marginLeft: 2 }}>
          Please enter a destination
        </Text>
      )}
    </View>
  );
}

// ── Drum-roll picker ──────────────────────────────────────────────────────────
const ITEM_H = 42;
function DrumRoll({ items, selectedIdx, onSelect, wrapHeight }: {
  items: string[]; selectedIdx: number; onSelect: (i: number) => void;
  wrapHeight?: number;
}) {
  const H    = wrapHeight ?? ITEM_H * 3;
  const padV = Math.round((H - ITEM_H) / 2);
  const ref  = useRef<ScrollView>(null);
  useEffect(() => {
    ref.current?.scrollTo({ y: selectedIdx * ITEM_H, animated: false });
  }, []);
  return (
    <View style={[qf.drumWrap, { height: H }]}>
      {/* highlight rail — centred in the visible window */}
      <View pointerEvents="none" style={[qf.drumRail, { top: padV }]} />
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_H);
          onSelect(Math.max(0, Math.min(items.length - 1, idx)));
        }}
        contentContainerStyle={{ paddingVertical: padV }}
      >
        {items.map((item, i) => (
          <Pressable
            key={item}
            style={{ height: ITEM_H, justifyContent: "center", alignItems: "center" }}
            onPress={() => {
              onSelect(i);
              ref.current?.scrollTo({ y: i * ITEM_H, animated: true });
            }}
          >
            <Text style={[qf.drumTxt, selectedIdx === i && qf.drumTxtActive]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// ── QuickForm ─────────────────────────────────────────────────────────────────
function QuickForm({ mode, onClose, onSubmit }: {
  mode: Mode; onClose: () => void; onSubmit: (data: any) => void;
}) {
  const [step, setStep]               = useState<1 | 2>(1);
  const [from, setFrom]               = useState("Your location");
  const [to, setTo]                   = useState("");
  const [companion, setCompanion]     = useState(false);
  const [companionType, setCompType]  = useState<string | null>(null);
  const [seats, setSeats]             = useState(2);
  const [dateIdx, setDateIdx]         = useState(0);
  const [hourIdx, setHourIdx]         = useState(3);  // 9 AM default
  const [minIdx, setMinIdx]           = useState(0);

  const [toError, setToError] = useState(false);

  const isRequest = mode === "request";

  const handleBack = () => { if (step === 2) setStep(1); else onClose(); };

  const handleSubmit = () => {
    if (!to.trim()) return;
    const h = hourIdx + 6;
    const hLabel = HOURS[hourIdx];
    const timeStr = `${hLabel}:${MINUTES[minIdx]}`;
    onSubmit({
      from: from || "Your location",
      to: to.trim(),
      time: timeStr,
      date: DATES[dateIdx].full,
      seats,
      wantsCompanion: companion,
      companionType: companion ? companionType : null,
    });
  };

  return (
    <View>
      {/* ── Header ── */}
      <View style={qf.header}>
        <TouchableOpacity onPress={handleBack} style={qf.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="arrow-left" size={20} color="#333" />
        </TouchableOpacity>
        <Text style={qf.headerTitle}>
          {step === 1 ? (isRequest ? "Need a Ride" : "Give a Ride") : "When?"}
        </Text>
        <View style={qf.stepDots}>
          <View style={[qf.dot, step === 1 && qf.dotActive]} />
          <View style={[qf.dot, step === 2 && qf.dotActive]} />
        </View>
      </View>

      {/* ── Step 1 ── */}
      {step === 1 && (
        <>
          <LocationField
            label="From" iconName="map-marker" iconColor="#2d7a4f"
            value={from} onChange={setFrom} placeholder="Starting point"
          />
          <LocationField
            label="To" iconName="map-marker-outline" iconColor="#e8672a"
            value={to}
            onChange={(v) => { setTo(v); if (v.trim()) setToError(false); }}
            placeholder={isRequest ? "Where are you going?" : "Destination"}
            autoFocus
            error={toError}
          />

          {/* Offer: seats */}
          {!isRequest && (
            <>
              <Text style={qf.label}>Seats available</Text>
              <View style={[qf.pillRow, { marginBottom: 14 }]}>
                {[1, 2, 3, 4].map((n) => (
                  <Pressable key={n}
                    style={[qf.pill, seats === n && qf.pillActive]}
                    onPress={() => setSeats(n)}>
                    <Text style={[qf.pillTxt, seats === n && qf.pillTxtActive]}>{n}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* Request: companion */}
          {isRequest && (
            <>
              <Pressable style={qf.toggleRow} onPress={() => setCompanion(!companion)}>
                <View style={qf.toggleLeft}>
                  <MaterialCommunityIcons name="account-heart" size={20} color="#2d7a4f" />
                  <Text style={qf.toggleTitle}>Need a companion?</Text>
                </View>
                <View style={[qf.toggle, companion && qf.toggleOn]}>
                  <View style={[qf.toggleThumb, companion && qf.toggleThumbOn]} />
                </View>
              </Pressable>

              {companion && (
                <View style={qf.companionGrid}>
                  {COMPANION_OPTS.map((opt) => (
                    <Pressable
                      key={opt.id}
                      style={[qf.compCard, companionType === opt.id && qf.compCardActive]}
                      onPress={() => setCompType(opt.id)}
                    >
                      <MaterialCommunityIcons
                        name={opt.icon as any} size={22}
                        color={companionType === opt.id ? "#fff" : "#2d7a4f"}
                      />
                      <Text style={[qf.compTxt, companionType === opt.id && qf.compTxtActive]}>
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}

          <TouchableOpacity
            style={qf.nextBtn}
            onPress={() => {
              if (!to.trim()) {
                setToError(true);
                setTimeout(() => setToError(false), 1500);
                return;
              }
              setStep(2);
            }}
            activeOpacity={0.82}
          >
            <Text style={qf.nextTxt}>Next</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
          </TouchableOpacity>
        </>
      )}

      {/* ── Step 2: Date + Time ── */}
      {step === 2 && (
        <>
          {/* Route summary */}
          <View style={qf.routeSummary}>
            <View style={qf.routeRow}>
              <MaterialCommunityIcons name="map-marker" size={14} color="#2d7a4f" />
              <Text style={qf.routeTxt} numberOfLines={1}>{from || "Your location"}</Text>
            </View>
            <View style={qf.routeDivider} />
            <View style={qf.routeRow}>
              <MaterialCommunityIcons name="map-marker-outline" size={14} color="#e8672a" />
              <Text style={qf.routeTxt} numberOfLines={1}>{to}</Text>
            </View>
          </View>

          {/* Date chips */}
          <Text style={qf.label}>Date</Text>
          <ScrollView
            horizontal showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 14 }}
            contentContainerStyle={{ gap: 8, paddingRight: 4 }}
          >
            {DATES.map((d, i) => (
              <Pressable key={i}
                style={[qf.dateChip, dateIdx === i && qf.dateChipActive]}
                onPress={() => setDateIdx(i)}
              >
                <Text style={[qf.dateLabel, dateIdx === i && qf.dateLabelActive]}>{d.label}</Text>
                <Text style={[qf.dateShort, dateIdx === i && qf.dateShortActive]}>{d.short}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Time drum rolls */}
          <Text style={qf.label}>Time</Text>
          <View style={qf.drumRow}>
            <View style={{ flex: 1 }}>
              <DrumRoll items={HOURS} selectedIdx={hourIdx} onSelect={setHourIdx} wrapHeight={150} />
            </View>
            <Text style={qf.drumColon}>:</Text>
            <View style={{ flex: 1 }}>
              <DrumRoll items={MINUTES} selectedIdx={minIdx} onSelect={setMinIdx} wrapHeight={150} />
            </View>
          </View>

          <TouchableOpacity style={qf.submitBtn} onPress={handleSubmit} activeOpacity={0.82}>
            <MaterialCommunityIcons
              name={isRequest ? "hand-wave" : "car-arrow-right"} size={20} color="#fff" />
            <Text style={qf.submitTxt}>{isRequest ? "Post Request" : "Post Ride"}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const qf = StyleSheet.create({
  // Header
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginBottom: 14, paddingTop: 2,
  },
  backBtn: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: "#f0f0f0",
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#1a1a1a" },
  stepDots: { flexDirection: "row", gap: 5, alignItems: "center", width: 34, justifyContent: "flex-end" },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#d9d9d9" },
  dotActive: { backgroundColor: "#2d7a4f", width: 16 },
  // Labels
  label: {
    fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#888",
    marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.6,
  },
  // Location input
  inputRow: {
    flexDirection: "row", alignItems: "center", gap: 9,
    backgroundColor: "#f0f4f0", borderRadius: 11,
    paddingHorizontal: 12, paddingVertical: 10,
    borderWidth: 1.5, borderColor: "transparent",
  },
  input: {
    flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: "#1a1a1a",
    ...(Platform.OS === "web" ? { outlineStyle: "none" } as any : {}),
  },
  // Autocomplete dropdown
  dropdown: {
    backgroundColor: "#fff", borderRadius: 11, marginTop: 2,
    borderWidth: 1, borderColor: "#e8ede8",
    shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  dropdownItem: {
    flexDirection: "row", alignItems: "center", gap: 9,
    paddingHorizontal: 13, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  dropdownTxt: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#333" },
  // Pills (seats)
  pillRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  pill: {
    paddingHorizontal: 20, paddingVertical: 8,
    borderRadius: 999, borderWidth: 1.5, borderColor: "#e0e0e0", backgroundColor: "#fff",
  },
  pillActive: { backgroundColor: "#2d7a4f", borderColor: "transparent" },
  pillTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#555" },
  pillTxtActive: { color: "#fff" },
  // Companion toggle row
  toggleRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "#f0f4f0", borderRadius: 11,
    paddingHorizontal: 12, paddingVertical: 11, marginTop: 10, marginBottom: 8,
  },
  toggleLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  toggleTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#1a1a1a" },
  toggle: {
    width: 42, height: 24, borderRadius: 12, backgroundColor: "#ddd",
    justifyContent: "center", padding: 2,
  },
  toggleOn: { backgroundColor: "#2d7a4f" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff" },
  toggleThumbOn: { alignSelf: "flex-end" },
  // Companion type 2×2 grid
  companionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  compCard: {
    flex: 1, minWidth: "44%", alignItems: "center", gap: 5,
    backgroundColor: "#e6f5ed", borderRadius: 12,
    paddingVertical: 12, borderWidth: 1.5, borderColor: "transparent",
  },
  compCardActive: { backgroundColor: "#2d7a4f", borderColor: "#2d7a4f" },
  compTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#2d7a4f", textAlign: "center" },
  compTxtActive: { color: "#fff" },
  // Next button
  nextBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, backgroundColor: "#2d7a4f", borderRadius: 999,
    paddingVertical: 14, marginTop: 8, marginBottom: 0,
  },
  nextTxt: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  // Step 2 route summary
  routeSummary: {
    backgroundColor: "#f0f4f0", borderRadius: 11,
    paddingHorizontal: 12, paddingVertical: 8, marginBottom: 14,
  },
  routeRow: { flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 3 },
  routeDivider: { height: 1, backgroundColor: "#e0e8e0", marginVertical: 2, marginLeft: 21 },
  routeTxt: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#333", flex: 1 },
  // Date chips
  dateChip: {
    alignItems: "center", paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 10, borderWidth: 1.5, borderColor: "#e0e0e0", backgroundColor: "#fff",
  },
  dateChipActive: { backgroundColor: "#2d7a4f", borderColor: "transparent" },
  dateLabel: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#555" },
  dateLabelActive: { color: "#fff" },
  dateShort: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#999", marginTop: 1 },
  dateShortActive: { color: "#d4f0e2" },
  // Drum roll time picker
  drumRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#f0f4f0", borderRadius: 14,
    overflow: "hidden", marginBottom: 14,
  },
  drumWrap: { overflow: "hidden" },
  drumRail: {
    position: "absolute", top: ITEM_H, left: 8, right: 8, height: ITEM_H,
    borderTopWidth: 1.5, borderBottomWidth: 1.5, borderColor: "#2d7a4f40",
    backgroundColor: "#2d7a4f0a", borderRadius: 8, zIndex: 1,
  },
  drumTxt: { fontSize: 18, fontFamily: "Inter_400Regular", color: "#c0c0c0" },
  drumTxtActive: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#1a1a1a" },
  drumColon: {
    fontSize: 22, fontFamily: "Inter_700Bold", color: "#1a1a1a",
    paddingHorizontal: 2, alignSelf: "center",
  },
  // Submit
  submitBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, backgroundColor: "#2d7a4f", borderRadius: 999,
    paddingVertical: 14, marginTop: 4,
  },
  submitTxt: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

// ── Home screen ───────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const insets  = useSafeAreaInsets();
  const { rides, addRide } = useRides();
  const { userName, points, addPoints, updateStats } = useUser();

  const [mode, setMode] = useState<null | Mode>(null);
  const formSlideAnim = useRef(new Animated.Value(0)).current;

  const topPad  = Platform.OS === "web" ? 67 : insets.top;
  const tabBarH = Platform.OS === "web" ? 67 : insets.bottom + 49;

  const openSheet = (m: Mode) => {
    formSlideAnim.setValue(0);
    setMode(m);
    Animated.spring(formSlideAnim, {
      toValue: 1, tension: 60, friction: 12, useNativeDriver: true,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(formSlideAnim, {
      toValue: 0, duration: 260,
      easing: Easing.out(Easing.cubic), useNativeDriver: true,
    }).start(() => setMode(null));
  };

  const handleSubmit = async (data: {
    from: string; to: string; time: string; date?: string; seats: number;
    wantsCompanion?: boolean; companionType?: string | null;
  }) => {
    const isRequest = mode === "request";
    const today = new Date();
    const dateStr = data.date
      || today.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

    await addRide({
      type: isRequest ? "request" : "offer",
      authorName: userName,
      from: data.from,
      to: data.to,
      date: dateStr,
      time: data.time,
      seats: isRequest ? undefined : data.seats,
      wantsCompanion: data.wantsCompanion || false,
    });

    const pts = isRequest ? 5 : 5;
    await addPoints(pts, isRequest ? "Posted a ride request" : "Offered a ride");
    await updateStats({ ridesOffered: isRequest ? 0 : 1 });
    closeSheet();
    router.push("/(tabs)/feed");
  };

  const formTranslateY = formSlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0],
  });

  const offerCount   = rides.filter((r) => r.type === "offer").length;
  const requestCount = rides.filter((r) => r.type === "request").length;
  const avatarLetter = (userName || "N")[0].toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: "#daeee4" }}>
      {/* Full-screen map */}
      <HomeMap rides={rides} rideCount={rides.length} />

      {/* Bottom gradient fade — map bleeds into sheet */}
      <View style={styles.mapFade} pointerEvents="none" />

      {/* ── Top header bar ── */}
      <View style={[styles.topBar, { top: topPad + 10 }]}>
        <View style={styles.topBarLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{avatarLetter}</Text>
          </View>
          <View>
            <Text style={styles.topGreetSub}>Good {getTimeOfDay()}</Text>
            <Text style={styles.topGreetName} numberOfLines={1}>
              {userName || "Neighbour"}
            </Text>
          </View>
        </View>
        <Pressable
          style={styles.pointsBadge}
          onPress={() => router.push("/(tabs)/profile" as any)}
        >
          <MaterialCommunityIcons name="star-circle" size={15} color="#c89a10" />
          <Text style={styles.pointsBadgeTxt}>{points} pts</Text>
        </Pressable>
      </View>


      {/* ── Bottom sheet ── */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kavWrap}
        pointerEvents="box-none"
      >
        {/* Collapsed sheet */}
        {!mode && (
          <View style={[styles.sheet, { paddingBottom: tabBarH + 10 }]}>
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            {/* Stats row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <View style={[styles.statIconBox, { backgroundColor: "#e6f5ed" }]}>
                  <MaterialCommunityIcons name="car-side" size={15} color="#2d7a4f" />
                </View>
                <View>
                  <Text style={styles.statNum}>{offerCount}</Text>
                  <Text style={styles.statLbl}>Offers nearby</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={[styles.statIconBox, { backgroundColor: "#fff0e8" }]}>
                  <MaterialCommunityIcons name="hand-wave" size={15} color="#e8672a" />
                </View>
                <View>
                  <Text style={styles.statNum}>{requestCount}</Text>
                  <Text style={styles.statLbl}>Requests</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={[styles.statIconBox, { backgroundColor: "#eef0ff" }]}>
                  <MaterialCommunityIcons name="account-group" size={15} color="#6b7eff" />
                </View>
                <View>
                  <Text style={styles.statNum}>48</Text>
                  <Text style={styles.statLbl}>Neighbours</Text>
                </View>
              </View>
            </View>

            {/* Search bar */}
            <TouchableOpacity
              style={styles.searchBar}
              onPress={() => openSheet("request")}
              activeOpacity={0.88}
            >
              <View style={styles.searchIconCircle}>
                <MaterialCommunityIcons name="map-search" size={19} color="#2d7a4f" />
              </View>
              <Text style={styles.searchPlaceholder}>Where are you going?</Text>
              <View style={styles.searchArrow}>
                <MaterialCommunityIcons name="arrow-right" size={16} color="#fff" />
              </View>
            </TouchableOpacity>

            {/* Action cards */}
            <View style={styles.cardRow}>
              {/* Need a Ride */}
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => openSheet("request")}
                activeOpacity={0.88}
              >
                <View style={[styles.cardTop, { backgroundColor: "#fff5f0" }]}>
                  <View style={styles.cardIconRing}>
                    <MaterialCommunityIcons name="hand-wave" size={30} color="#e8672a" />
                  </View>
                  <View style={[styles.cardTopBadge, { backgroundColor: "#e8672a" }]}>
                    <Text style={styles.cardTopBadgeTxt}>Rider</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>Need a Ride</Text>
                  <Text style={styles.cardSub}>Ask a neighbour for help getting around</Text>
                  <View style={[styles.cardCta, { backgroundColor: "#fff0e8" }]}>
                    <Text style={[styles.cardCtaTxt, { color: "#e8672a" }]}>Request →</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Give a Ride */}
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => openSheet("offer")}
                activeOpacity={0.88}
              >
                <View style={[styles.cardTop, { backgroundColor: "#f0faf4" }]}>
                  <View style={styles.cardIconRing}>
                    <MaterialCommunityIcons name="car-side" size={30} color="#2d7a4f" />
                  </View>
                  <View style={[styles.cardTopBadge, { backgroundColor: "#2d7a4f" }]}>
                    <Text style={styles.cardTopBadgeTxt}>Driver</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>Give a Ride</Text>
                  <Text style={styles.cardSub}>Share your journey with neighbours</Text>
                  <View style={[styles.cardCta, { backgroundColor: "#e6f5ed" }]}>
                    <Text style={[styles.cardCtaTxt, { color: "#2d7a4f" }]}>Offer →</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Form sheet */}
        {mode && (
          <Animated.View
            style={[styles.sheet, {
              paddingBottom: tabBarH + 16,
              transform: [{ translateY: formTranslateY }],
            }]}
          >
            <TouchableOpacity style={styles.handleWrap} onPress={closeSheet} activeOpacity={0.6}>
              <View style={styles.handle} />
            </TouchableOpacity>
            <QuickForm
              mode={mode}
              onClose={closeSheet}
              onSubmit={handleSubmit}
            />
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  /* Map */
  mapFade: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: 260,
    backgroundColor: "rgba(255,255,255,0.45)",
  },

  /* Floating top header */
  topBar: {
    position: "absolute", left: 14, right: 14,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.86)",
    borderRadius: 22, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.95)",
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.13, shadowRadius: 18, elevation: 10,
  },
  topBarLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: "#2d7a4f",
    alignItems: "center", justifyContent: "center",
    borderWidth: 2.5, borderColor: "#fff",
  },
  avatarTxt: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  topGreetSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#5a9a78", marginBottom: 1 },
  topGreetName: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#1a2e22" },

  pointsBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "#fffbea",
    borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1.5, borderColor: "#f2d060",
    shadowColor: "#c89a10", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  pointsBadgeTxt: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#9a7200" },

  /* Sheet */
  kavWrap: { position: "absolute", bottom: 0, left: 0, right: 0 },
  sheet: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30, borderTopRightRadius: 30,
    paddingHorizontal: 20, paddingTop: 4,
    shadowColor: "#2d7a4f",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.10, shadowRadius: 20, elevation: 20,
  },
  handleWrap: { alignItems: "center", paddingVertical: 10 },
  handle: { width: 40, height: 4, backgroundColor: "#e4e4e4", borderRadius: 2 },

  /* Stats row */
  statsRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#f7f9f8", borderRadius: 18,
    paddingVertical: 14, paddingHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1, borderColor: "#eef0ee",
  },
  statItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: 9 },
  statIconBox: {
    width: 34, height: 34, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  statNum: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#1a1a1a", lineHeight: 19 },
  statLbl: { fontSize: 10, fontFamily: "Inter_400Regular", color: "#999" },
  statDivider: { width: 1, height: 30, backgroundColor: "#e4e4e4", marginHorizontal: 2 },

  /* Search bar */
  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#f5f9f6",
    borderRadius: 18, paddingHorizontal: 14, paddingVertical: 13,
    borderWidth: 1.5, borderColor: "#cce8d8",
    marginBottom: 14,
    shadowColor: "#2d7a4f", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 2,
  },
  searchIconCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#e2f3ea",
    alignItems: "center", justifyContent: "center",
  },
  searchPlaceholder: {
    flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: "#b0b8b2",
  },
  searchArrow: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: "#2d7a4f",
    alignItems: "center", justifyContent: "center",
    shadowColor: "#2d7a4f", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 6, elevation: 4,
  },

  /* Action cards */
  cardRow: { flexDirection: "row", gap: 12 },
  actionCard: {
    flex: 1, borderRadius: 22, overflow: "hidden",
    borderWidth: 1.5, borderColor: "#f0f0f0",
    shadowColor: "#000", shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07, shadowRadius: 10, elevation: 3,
  },
  cardTop: {
    paddingTop: 18, paddingHorizontal: 16, paddingBottom: 16,
    alignItems: "flex-start",
    position: "relative",
  },
  cardIconRing: {
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: "rgba(255,255,255,0.7)",
    alignItems: "center", justifyContent: "center",
    marginBottom: 8,
  },
  cardTopBadge: {
    position: "absolute", top: 12, right: 12,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 999,
  },
  cardTopBadgeTxt: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" },
  cardBody: { backgroundColor: "#fff", padding: 14 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#111", marginBottom: 4 },
  cardSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#aaa", lineHeight: 15, marginBottom: 12 },
  cardCta: {
    alignSelf: "flex-start",
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 999,
  },
  cardCtaTxt: { fontSize: 12, fontFamily: "Inter_700Bold" },
});
