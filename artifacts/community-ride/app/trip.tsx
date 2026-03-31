import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import TripMap from "@/components/TripMap";
import { CompanionMode, useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";

const SCREEN_W = Dimensions.get("window").width;
const CARD_W   = Math.min(SCREEN_W - 32, 480);
const PRIMARY  = "#2d7a4f";
const ACCENT   = "#e8672a";
const BG       = "#f4f7f4";
const COMPANION_BG = "#fff8f0";
const COMPANION_BORDER = "#fde8cc";

// ── Companion mode meta ──────────────────────────────────────────────────────
const COMPANION_META: Record<CompanionMode, {
  icon: string;
  mcIcon: string;
  label: string;
  verb: string;
  tip: string;
}> = {
  car:  { icon: "car",        mcIcon: "car-side",   label: "By Car",         verb: "drive",  tip: "Pick them up in your car and drop them off together." },
  bus:  { icon: "bus",        mcIcon: "bus",         label: "By Bus",         verb: "take",   tip: "Meet at the stop and ride the bus together." },
  bike: { icon: "bicycle",    mcIcon: "bicycle",     label: "By Bike",        verb: "cycle",  tip: "Ride alongside them for safety and company." },
  walk: { icon: "footsteps",  mcIcon: "walk",        label: "On Foot",        verb: "walk",   tip: "Walk together — great for nearby errands." },
};

// ── Journey phases ──────────────────────────────────────────────────────────
const phases = [
  { icon: "car",             label: (name: string) => `Heading to pick up ${name}` },
  { icon: "location",        label: (name: string) => `Arrived at pickup — get ${name}` },
  { icon: "navigate",        label: (name: string) => `Heading to destination with ${name}` },
  { icon: "checkmark-circle",label: (_: string)    => "Trip complete!" },
];

// ── Tiny helpers ─────────────────────────────────────────────────────────────
function EtaCard({ minutes, label, icon, active }: { minutes: number; label: string; icon: string; active: boolean }) {
  return (
    <View style={[etaStyles.card, active && etaStyles.cardActive]}>
      <Ionicons name={icon as any} size={20} color={active ? "#fff" : PRIMARY} />
      <Text style={[etaStyles.min, active && etaStyles.minActive]}>{minutes} min</Text>
      <Text style={[etaStyles.lbl, active && etaStyles.lblActive]}>{label}</Text>
    </View>
  );
}

function StepRow({ done, active, icon, text }: { done: boolean; active: boolean; icon: string; text: string }) {
  return (
    <View style={stepStyles.row}>
      <View style={[stepStyles.dot, done && stepStyles.dotDone, active && stepStyles.dotActive]}>
        <Ionicons
          name={done ? "checkmark" : (active ? (icon as any) : "ellipse-outline")}
          size={14}
          color={done || active ? "#fff" : "#aaa"}
        />
      </View>
      <View style={stepStyles.line} />
      <Text style={[stepStyles.txt, active && stepStyles.txtActive, done && stepStyles.txtDone]}>
        {text}
      </Text>
    </View>
  );
}

// ── Main screen ──────────────────────────────────────────────────────────────
export default function TripScreen() {
  const { rideId } = useLocalSearchParams<{ rideId: string }>();
  const { rides, markTripComplete } = useRides();
  const { userName, addPoints, updateStats } = useUser();
  const insets     = useSafeAreaInsets();

  const ride = rides.find((r) => r.id === rideId);

  // Simulated ETAs (stable between renders)
  const etaToPickup = useMemo(() => Math.floor(Math.random() * 10) + 5, []);
  const etaToDest   = useMemo(() => Math.floor(Math.random() * 15) + 10, []);

  const [phase, setPhase]       = useState(0); // 0-3
  const [elapsed, setElapsed]   = useState(0); // minutes ticked off
  const fadeAnim = useRef(new Animated.Value(1)).current;

  function advancePhase() {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
    const next = Math.min(phase + 1, 3);
    setPhase(next);
    if (phase === 0) setElapsed(etaToPickup);
    if (phase === 2) {
      setElapsed(etaToPickup + etaToDest);
      // Persist completion + award bonus points
      if (rideId) {
        markTripComplete(rideId);
        const bonusPts = isCompanion ? 20 : 15;
        const bonusWhy = isCompanion ? "Completed a companion trip" : "Completed a trip";
        addPoints(bonusPts, bonusWhy);
        updateStats({ tripsCompleted: 1, ...(isCompanion ? { companionTrips: 1 } : {}) });
      }
    }
  }

  const paddingTop = Platform.OS === "web"
    ? 67
    : insets.top;

  if (!ride) {
    return (
      <View style={[styles.center, { paddingTop }]}>
        <Ionicons name="alert-circle-outline" size={48} color={PRIMARY} />
        <Text style={styles.notFound}>Ride not found.</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnTxt}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const riderName = ride.authorName || "your neighbour";

  // Companion info
  const isCompanion = ride.wantsCompanion === true;
  const companionMeta = isCompanion && ride.companionMode ? COMPANION_META[ride.companionMode] : null;
  const companionLabel = companionMeta ? companionMeta.label : null;

  // Button labels per phase — companion-aware
  const actionVerb = companionMeta?.verb ?? "go";
  const buttonCfg: Record<number, { label: string; color: string } | null> = {
    0: { label: `I've arrived at pickup`, color: PRIMARY },
    1: { label: isCompanion ? `Ready — ${actionVerb} together!` : `${riderName} is in — let's go!`, color: PRIMARY },
    2: { label: `We've arrived — trip complete!`, color: ACCENT },
    3: null,
  };
  const btn = buttonCfg[phase];

  // Status bar colours
  const statusColors = ["#2d7a4f", "#1f5a39", "#e8672a", "#27ae60"];
  const statusColor  = statusColors[phase] ?? PRIMARY;

  const mapWidth = Math.min(SCREEN_W - 32, 500);

  return (
    <View style={[styles.root, { paddingTop }]}>
      {/* ── Top nav bar ── */}
      <View style={styles.nav}>
        <Pressable onPress={() => router.back()} style={styles.navBack} hitSlop={12}>
          <Ionicons name="arrow-back" size={22} color={PRIMARY} />
        </Pressable>
        <Text style={styles.navTitle}>Active Trip</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Status banner ── */}
        <Animated.View style={[styles.statusBanner, { backgroundColor: statusColor, opacity: fadeAnim }]}>
          <Ionicons name={phases[phase].icon as any} size={24} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.statusTxt}>{phases[phase].label(riderName)}</Text>
        </Animated.View>

        {/* ── Rider info card ── */}
        <View style={styles.riderCard}>
          <View style={[styles.avatar, { backgroundColor: statusColor }]}>
            <Text style={styles.avatarLetter}>{(riderName[0] || "?").toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.riderName}>{riderName}</Text>
            <Text style={styles.riderRoute} numberOfLines={1}>
              {ride.from}  →  {ride.to}
            </Text>
          </View>
          {/* Open in maps icon */}
          <Pressable
            onPress={() => {
              const dest = encodeURIComponent(phase < 2 ? ride.from : ride.to);
              const url = `https://www.google.com/maps/search/?api=1&query=${dest}`;
              if (typeof window !== "undefined") window.open(url, "_blank");
            }}
            style={styles.mapsBtn}
            hitSlop={8}
          >
            <Ionicons name="map-outline" size={22} color={PRIMARY} />
            <Text style={styles.mapsBtnTxt}>Maps</Text>
          </Pressable>
        </View>

        {/* ── Companion details card (only shown if ride has companion mode) ── */}
        {isCompanion && (
          <View style={styles.companionCard}>
            {/* Header row */}
            <View style={styles.companionHeader}>
              <View style={styles.companionIconWrap}>
                <MaterialCommunityIcons
                  name={(companionMeta?.mcIcon ?? "account-group") as any}
                  size={22}
                  color={ACCENT}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.companionTitle}>
                  Travel Companion Request
                </Text>
                <Text style={styles.companionMode}>
                  {companionMeta?.label ?? "Companion mode"}
                </Text>
              </View>
              {/* Mode badge */}
              <View style={styles.companionBadge}>
                <Text style={styles.companionBadgeTxt}>
                  {companionMeta?.label ?? "Companion"}
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.companionDivider} />

            {/* Tip row */}
            <View style={styles.companionTipRow}>
              <Ionicons name="information-circle-outline" size={16} color={ACCENT} />
              <Text style={styles.companionTip}>
                {companionMeta?.tip ?? `${riderName} would like a travel companion for this trip.`}
              </Text>
            </View>

            {/* What to bring / phase-aware hint */}
            <View style={styles.companionHintRow}>
              <Ionicons
                name={phase < 2 ? "time-outline" : "checkmark-circle-outline"}
                size={15}
                color={phase < 2 ? "#888" : PRIMARY}
              />
              <Text style={[styles.companionHintTxt, phase >= 2 && { color: PRIMARY }]}>
                {phase === 0
                  ? `Head to ${ride.from} — ${riderName} is waiting there`
                  : phase === 1
                  ? `${riderName} is ready — ${companionMeta?.verb ?? "go"} together to ${ride.to}`
                  : phase === 2
                  ? `Travelling together ${companionMeta?.label?.toLowerCase() ?? ""} to ${ride.to}`
                  : `Companion trip complete — well done!`}
              </Text>
            </View>
          </View>
        )}

        {/* ── Map ── */}
        <View style={[styles.mapWrap, { width: mapWidth, alignSelf: "center" }]}>
          <TripMap
            fromLabel={ride.from}
            toLabel={ride.to}
            phase={phase}
            width={mapWidth}
          />
          {/* compass badge */}
          <View style={styles.compassBadge}>
            <Ionicons name="compass-outline" size={18} color={PRIMARY} />
          </View>
        </View>

        {/* ── ETA cards ── */}
        <View style={styles.etaRow}>
          <EtaCard
            minutes={Math.max(0, etaToPickup - elapsed)}
            label="to pickup"
            icon="location-outline"
            active={phase === 0}
          />
          <EtaCard
            minutes={Math.max(0, etaToPickup + etaToDest - elapsed)}
            label="total trip"
            icon="flag-outline"
            active={phase === 2}
          />
        </View>

        {/* ── Route detail cards ── */}
        <View style={styles.routeCard}>
          <RouteStop
            icon="ellipse"
            iconColor="#4a90e2"
            label="Your location"
            sub="Starting point"
          />
          <View style={styles.connector}>
            <View style={[styles.connLine, { backgroundColor: phase >= 1 ? PRIMARY : "#ccc" }]} />
            <Text style={styles.connEta}>{Math.max(0, etaToPickup - elapsed)} min</Text>
            <View style={[styles.connLine, { backgroundColor: phase >= 1 ? PRIMARY : "#ccc" }]} />
          </View>
          <RouteStop
            icon="location"
            iconColor={PRIMARY}
            label={ride.from}
            sub={`Pick up ${riderName}`}
          />
          <View style={styles.connector}>
            <View style={[styles.connLine, { backgroundColor: phase >= 3 ? PRIMARY : "#ccc" }]} />
            <Text style={styles.connEta}>{Math.max(0, etaToDest)} min</Text>
            <View style={[styles.connLine, { backgroundColor: phase >= 3 ? PRIMARY : "#ccc" }]} />
          </View>
          <RouteStop
            icon="flag"
            iconColor={ACCENT}
            label={ride.to}
            sub="Drop-off point"
          />
        </View>

        {/* ── Journey steps ── */}
        <Text style={styles.sectionLabel}>JOURNEY STEPS</Text>
        <View style={styles.stepsCard}>
          <StepRow
            done={phase > 0}
            active={phase === 0}
            icon="car"
            text={`Head to ${ride.from} to meet ${riderName} (${etaToPickup} min)`}
          />
          <StepRow
            done={phase > 1}
            active={phase === 1}
            icon="location"
            text={isCompanion
              ? `Meet ${riderName} — travel ${companionLabel?.toLowerCase() ?? "together"} to ${ride.to}`
              : `${riderName} gets in — set off together`}
          />
          <StepRow
            done={phase > 2}
            active={phase === 2}
            icon="navigate"
            text={`${isCompanion ? "Travelling" : "Driving"} to ${ride.to} (${etaToDest} min)`}
          />
          <StepRow
            done={phase > 3}
            active={phase === 3}
            icon="checkmark-circle"
            text={isCompanion ? "Companion trip complete — great job!" : "Trip complete — great job!"}
          />
        </View>

        {/* ── Action button ── */}
        {btn && (
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: btn.color, opacity: pressed ? 0.85 : 1 }]}
            onPress={advancePhase}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.actionBtnTxt}>{btn.label}</Text>
          </Pressable>
        )}

        {/* ── Completion card ── */}
        {phase === 3 && (
          <View style={styles.doneCard}>
            <Ionicons name="heart" size={36} color={PRIMARY} />
            <Text style={styles.doneTxt}>Thank you for helping your community!</Text>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: PRIMARY, marginTop: 16 }]}
              onPress={() => router.replace("/(tabs)")}
            >
              <Text style={styles.actionBtnTxt}>Back to Home</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ── Route stop sub-component ─────────────────────────────────────────────────
function RouteStop({ icon, iconColor, label, sub }: { icon: string; iconColor: string; label: string; sub: string }) {
  return (
    <View style={stopStyles.row}>
      <Ionicons name={icon as any} size={20} color={iconColor} style={stopStyles.icon} />
      <View>
        <Text style={stopStyles.label}>{label}</Text>
        <Text style={stopStyles.sub}>{sub}</Text>
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: BG },
  center:{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: BG },
  notFound: { fontSize: 18, color: "#555", marginTop: 12 },

  nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10 },
  navBack:  { width: 36, height: 36, borderRadius: 18, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  navTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#1a3a2a" },

  scroll: { paddingHorizontal: 16, paddingTop: 4, gap: 14 },

  statusBanner: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 16, paddingVertical: 14, paddingHorizontal: 18,
    shadowColor: "#000", shadowOpacity: 0.10, shadowRadius: 8, elevation: 3,
  },
  statusTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },

  riderCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 14,
    flexDirection: "row", alignItems: "center", gap: 12,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  avatar:       { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarLetter: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  riderName:    { fontSize: 16, fontFamily: "Inter_700Bold", color: "#1a3a2a" },
  riderRoute:   { fontSize: 13, fontFamily: "Inter_400Regular", color: "#666", marginTop: 2 },
  mapsBtn:      { alignItems: "center", gap: 2, paddingHorizontal: 8 },
  mapsBtnTxt:   { fontSize: 11, color: PRIMARY, fontFamily: "Inter_600SemiBold" },

  mapWrap: {
    borderRadius: 20, overflow: "hidden",
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
    position: "relative",
  },
  compassBadge: {
    position: "absolute", top: 10, right: 10,
    backgroundColor: "#fff", borderRadius: 20, padding: 6,
    shadowColor: "#000", shadowOpacity: 0.10, shadowRadius: 4, elevation: 2,
  },

  etaRow: { flexDirection: "row", gap: 12 },

  routeCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  connector: { flexDirection: "row", alignItems: "center", marginLeft: 10, marginVertical: 4, gap: 6 },
  connLine:  { flex: 1, height: 1.5, borderRadius: 2 },
  connEta:   { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#888" },

  sectionLabel: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#999", letterSpacing: 1.2, marginBottom: -6 },
  stepsCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 4,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },

  actionBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    borderRadius: 999, paddingVertical: 16, paddingHorizontal: 24,
    shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 8, elevation: 4,
  },
  actionBtnTxt: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },

  doneCard: {
    backgroundColor: "#fff", borderRadius: 20, padding: 24,
    alignItems: "center", gap: 8,
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  doneTxt: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#1a3a2a", textAlign: "center" },

  backBtn:    { marginTop: 16, backgroundColor: PRIMARY, borderRadius: 999, paddingHorizontal: 24, paddingVertical: 12 },
  backBtnTxt: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },

  // ── Companion card ──
  companionCard: {
    backgroundColor: COMPANION_BG,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COMPANION_BORDER,
    padding: 14,
    gap: 10,
  },
  companionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  companionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fde8cc",
    alignItems: "center",
    justifyContent: "center",
  },
  companionTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#1a3a2a",
  },
  companionMode: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: ACCENT,
    marginTop: 1,
  },
  companionBadge: {
    backgroundColor: ACCENT,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  companionBadgeTxt: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  companionDivider: {
    height: 1,
    backgroundColor: COMPANION_BORDER,
  },
  companionTipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  companionTip: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#555",
    lineHeight: 19,
  },
  companionHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
  },
  companionHintTxt: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#777",
  },
});

const etaStyles = StyleSheet.create({
  card:       { flex: 1, backgroundColor: "#fff", borderRadius: 14, padding: 14, alignItems: "center", gap: 4, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 5, elevation: 2 },
  cardActive: { backgroundColor: PRIMARY },
  min:        { fontSize: 24, fontFamily: "Inter_700Bold", color: "#1a3a2a" },
  minActive:  { color: "#fff" },
  lbl:        { fontSize: 12, fontFamily: "Inter_400Regular", color: "#888" },
  lblActive:  { color: "rgba(255,255,255,0.8)" },
});

const stepStyles = StyleSheet.create({
  row:     { flexDirection: "row", alignItems: "center", paddingVertical: 8, gap: 12 },
  dot:     { width: 28, height: 28, borderRadius: 14, backgroundColor: "#e8e8e8", alignItems: "center", justifyContent: "center" },
  dotDone: { backgroundColor: PRIMARY },
  dotActive:{ backgroundColor: ACCENT },
  line:    { flex: 1 },
  txt:     { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: "#666" },
  txtActive:{ fontFamily: "Inter_600SemiBold", color: "#1a3a2a" },
  txtDone: { color: "#aaa", textDecorationLine: "line-through" },
});

const stopStyles = StyleSheet.create({
  row:   { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  icon:  { width: 28, textAlign: "center" },
  label: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#1a3a2a" },
  sub:   { fontSize: 12, fontFamily: "Inter_400Regular", color: "#888", marginTop: 1 },
});
