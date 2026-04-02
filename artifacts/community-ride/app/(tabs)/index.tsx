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
      <HomeMap rideCount={rides.length} />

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

      {/* ── Nearby activity strip (floats above sheet) ── */}
      {!mode && (
        <View style={styles.activityStrip}>
          <View style={styles.activityPill}>
            <MaterialCommunityIcons name="car-side" size={13} color="#2d7a4f" />
            <Text style={styles.activityTxt}>{offerCount} rides nearby</Text>
          </View>
          <View style={styles.activityDot} />
          <View style={styles.activityPill}>
            <MaterialCommunityIcons name="hand-wave" size={13} color="#e8672a" />
            <Text style={styles.activityTxt}>{requestCount} requests</Text>
          </View>
        </View>
      )}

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

            {/* Search bar */}
            <TouchableOpacity
              style={styles.searchBar}
              onPress={() => openSheet("request")}
              activeOpacity={0.88}
            >
              <View style={styles.searchIconCircle}>
                <MaterialCommunityIcons name="magnify" size={18} color="#2d7a4f" />
              </View>
              <Text style={styles.searchPlaceholder}>Where are you going?</Text>
              <View style={styles.searchArrow}>
                <MaterialCommunityIcons name="arrow-right" size={16} color="#fff" />
              </View>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orTxt}>or choose an action</Text>
              <View style={styles.orLine} />
            </View>

            {/* Action cards */}
            <View style={styles.cardRow}>
              <TouchableOpacity
                style={[styles.actionCard, { borderColor: "#f5d5c0" }]}
                onPress={() => openSheet("request")}
                activeOpacity={0.88}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: "#fff0e8" }]}>
                  <MaterialCommunityIcons name="hand-wave" size={26} color="#e8672a" />
                </View>
                <Text style={styles.actionTitle}>Need a Ride</Text>
                <Text style={styles.actionSub}>Ask a neighbour{"\n"}for help</Text>
                <View style={[styles.actionChevron, { backgroundColor: "#fff0e8" }]}>
                  <MaterialCommunityIcons name="chevron-right" size={14} color="#e8672a" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionCard, { borderColor: "#b8dfc8" }]}
                onPress={() => openSheet("offer")}
                activeOpacity={0.88}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: "#e6f5ed" }]}>
                  <MaterialCommunityIcons name="car-arrow-right" size={26} color="#2d7a4f" />
                </View>
                <Text style={styles.actionTitle}>Give a Ride</Text>
                <Text style={styles.actionSub}>Share your{"\n"}journey</Text>
                <View style={[styles.actionChevron, { backgroundColor: "#e6f5ed" }]}>
                  <MaterialCommunityIcons name="chevron-right" size={14} color="#2d7a4f" />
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
  mapFade: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: 200,
    backgroundColor: "rgba(245,248,245,0.55)",
  },

  topBar: {
    position: "absolute", left: 16, right: 16,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  topBarLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#2d7a4f",
    alignItems: "center", justifyContent: "center",
    borderWidth: 2.5, borderColor: "#fff",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18, shadowRadius: 6, elevation: 5,
  },
  avatarTxt: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  topGreetSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#2d7a4f" },
  topGreetName: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#1a2e22" },

  pointsBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: "rgba(255,249,232,0.95)",
    borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1.5, borderColor: "#f5d878",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
  },
  pointsBadgeTxt: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#a07800" },

  activityStrip: {
    position: "absolute", bottom: 230,
    alignSelf: "center",
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 999,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
    borderWidth: 1, borderColor: "#e2ede7",
  },
  activityPill: { flexDirection: "row", alignItems: "center", gap: 5 },
  activityTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#333" },
  activityDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#ccc" },

  kavWrap: { position: "absolute", bottom: 0, left: 0, right: 0 },

  sheet: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 20, paddingTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12, shadowRadius: 16, elevation: 16,
  },

  handleWrap: { alignItems: "center", paddingVertical: 8 },
  handle: { width: 36, height: 4, backgroundColor: "#e0e0e0", borderRadius: 2 },

  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#f4f8f5",
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1.5, borderColor: "#d2e8da",
    marginBottom: 16,
  },
  searchIconCircle: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: "#e6f5ed",
    alignItems: "center", justifyContent: "center",
  },
  searchPlaceholder: {
    flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: "#aaa",
  },
  searchArrow: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: "#2d7a4f",
    alignItems: "center", justifyContent: "center",
  },

  orRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  orLine: { flex: 1, height: 1, backgroundColor: "#ebebeb" },
  orTxt: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#bbb" },

  cardRow: { flexDirection: "row", gap: 12 },
  actionCard: {
    flex: 1, backgroundColor: "#fff",
    borderRadius: 18, padding: 16,
    borderWidth: 1.5,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  actionIconWrap: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: "center", justifyContent: "center", marginBottom: 10,
  },
  actionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#1a1a1a", marginBottom: 3 },
  actionSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#999", lineHeight: 16, flex: 1 },
  actionChevron: {
    alignSelf: "flex-end", marginTop: 8,
    width: 26, height: 26, borderRadius: 13,
    alignItems: "center", justifyContent: "center",
  },
});
