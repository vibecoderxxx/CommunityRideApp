import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ride, useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";

const PRIMARY  = "#2d7a4f";
const ACCENT   = "#e8672a";
const BG       = "#f4f7f4";
const SUCCESS  = "#27ae60";

// ── Sub-tab pill ─────────────────────────────────────────────────────────────
function SubTab({
  label,
  icon,
  active,
  count,
  onPress,
}: {
  label: string;
  icon: string;
  active: boolean;
  count: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.subTab,
        active && styles.subTabActive,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Ionicons name={icon as any} size={16} color={active ? "#fff" : "#666"} />
      <Text style={[styles.subTabTxt, active && styles.subTabTxtActive]}>
        {label}
      </Text>
      {count > 0 && (
        <View style={[styles.countBadge, active && styles.countBadgeActive]}>
          <Text style={[styles.countBadgeTxt, active && styles.countBadgeTxtActive]}>
            {count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// ── Trip card (simplified) ───────────────────────────────────────────────────
function TripCard({
  ride,
  isCompleted,
  role,
  onViewTrip,
}: {
  ride: Ride;
  isCompleted: boolean;
  role: "helper" | "poster";
  onViewTrip: () => void;
}) {
  const accentColor = ride.type === "request" ? ACCENT : PRIMARY;
  const roleLabel   = role === "helper"
    ? ride.wantsCompanion ? "Companion" : "Helper"
    : ride.type === "request" ? "Your Request" : "Your Offer";
  const roleIcon: any = role === "helper"
    ? ride.wantsCompanion ? "people" : "hand-left"
    : ride.type === "request" ? "hand-left-outline" : "car";

  return (
    <View style={[styles.card, isCompleted && styles.cardCompleted]}>
      {/* Coloured top strip */}
      <View style={[styles.strip, { backgroundColor: isCompleted ? "#e8f5e9" : accentColor + "18" }]}>
        <View style={[styles.rolePill, { backgroundColor: isCompleted ? SUCCESS : accentColor }]}>
          <Ionicons name={roleIcon} size={11} color="#fff" />
          <Text style={styles.rolePillTxt}>{roleLabel}</Text>
        </View>
        {isCompleted && (
          <View style={styles.donePill}>
            <Ionicons name="checkmark-circle" size={12} color={SUCCESS} />
            <Text style={styles.donePillTxt}>Completed</Text>
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        {/* Author */}
        <View style={styles.authorRow}>
          <View style={[styles.avatar, { backgroundColor: accentColor + "20" }]}>
            <Text style={[styles.avatarLetter, { color: accentColor }]}>
              {ride.authorName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.authorName}>{ride.authorName}</Text>
            <Text style={styles.dateTime}>{ride.date} · {ride.time}</Text>
          </View>
          {ride.wantsCompanion && (
            <View style={styles.companionBadge}>
              <MaterialCommunityIcons
                name={
                  ride.companionMode === "car"  ? "car-side" :
                  ride.companionMode === "bus"  ? "bus" :
                  ride.companionMode === "bike" ? "bicycle" : "walk"
                }
                size={13}
                color={ACCENT}
              />
            </View>
          )}
        </View>

        {/* Route */}
        <View style={styles.routeRow}>
          <View style={[styles.dot, { backgroundColor: PRIMARY }]} />
          <Text style={styles.routeTxt} numberOfLines={1}>{ride.from}</Text>
          <View style={styles.routeArrow}>
            <Ionicons name="arrow-forward" size={12} color="#aaa" />
          </View>
          <View style={[styles.dot, { backgroundColor: ACCENT }]} />
          <Text style={styles.routeTxt} numberOfLines={1}>{ride.to}</Text>
        </View>

        {/* Note snippet */}
        {ride.note ? (
          <Text style={styles.note} numberOfLines={1}>"{ride.note}"</Text>
        ) : null}

        {/* Action */}
        {!isCompleted && role === "helper" && (
          <Pressable
            style={({ pressed }) => [styles.viewBtn, { opacity: pressed ? 0.85 : 1 }]}
            onPress={onViewTrip}
          >
            <Ionicons name="navigate" size={15} color="#fff" />
            <Text style={styles.viewBtnTxt}>Continue Trip</Text>
          </Pressable>
        )}
        {isCompleted && (
          <View style={styles.completedRow}>
            <Ionicons name="checkmark-circle" size={15} color={SUCCESS} />
            <Text style={styles.completedTxt}>Trip successfully completed</Text>
          </View>
        )}
        {!isCompleted && role === "poster" && (
          <View style={styles.pendingRow}>
            <Ionicons name="time-outline" size={14} color="#888" />
            <Text style={styles.pendingTxt}>
              {ride.acceptedBy
                ? `${ride.acceptedBy} is helping you`
                : "Waiting for a neighbour to help"}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ tab }: { tab: "active" | "past" }) {
  return (
    <View style={styles.empty}>
      <Ionicons
        name={tab === "active" ? "car-outline" : "checkmark-done-circle-outline"}
        size={52}
        color="#ccc"
      />
      <Text style={styles.emptyTitle}>
        {tab === "active" ? "No active trips" : "No past trips yet"}
      </Text>
      <Text style={styles.emptySub}>
        {tab === "active"
          ? "Accept a ride from the Feed or post a request to get started."
          : "Completed trips will appear here once you finish a journey."}
      </Text>
      {tab === "active" && (
        <Pressable
          style={styles.emptyBtn}
          onPress={() => router.push("/(tabs)/feed" as any)}
        >
          <Text style={styles.emptyBtnTxt}>Browse the Feed</Text>
        </Pressable>
      )}
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function TripsScreen() {
  const { rides, completedTripIds } = useRides();
  const { userName }                = useUser();
  const insets                      = useSafeAreaInsets();
  const [tab, setTab]               = useState<"active" | "past">("active");

  const paddingTop = Platform.OS === "web" ? 67 : insets.top;

  // Rides where I'm the helper (I accepted to help someone else)
  const helperRides = rides.filter((r) => r.acceptedBy === userName);

  // Rides I posted (request or offer) that have been accepted by someone
  const posterRides = rides.filter(
    (r) => r.authorName === userName && r.acceptedBy && r.acceptedBy !== userName
  );

  // Active: helper rides not yet complete + poster rides with someone helping
  const activeTrips: Array<{ ride: Ride; role: "helper" | "poster" }> = [
    ...helperRides
      .filter((r) => !completedTripIds.includes(r.id))
      .map((r) => ({ ride: r, role: "helper" as const })),
    ...posterRides
      .filter((r) => !completedTripIds.includes(r.id))
      .map((r) => ({ ride: r, role: "poster" as const })),
  ];

  // Past: any ride (helper or poster) that is in completedTripIds
  const completedHelperRides = helperRides.filter((r) => completedTripIds.includes(r.id));
  const completedPosterRides = posterRides.filter((r) => completedTripIds.includes(r.id));
  const pastTrips: Array<{ ride: Ride; role: "helper" | "poster" }> = [
    ...completedHelperRides.map((r) => ({ ride: r, role: "helper" as const })),
    ...completedPosterRides.map((r) => ({ ride: r, role: "poster" as const })),
  ].sort((a, b) => b.ride.createdAt - a.ride.createdAt);

  const displayed = tab === "active" ? activeTrips : pastTrips;

  return (
    <View style={[styles.root, { paddingTop }]}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>My Trips</Text>
        <Text style={styles.subtitle}>Your journey history</Text>
      </View>

      {/* ── Sub-tab pills ── */}
      <View style={styles.pillRow}>
        <SubTab
          label="Active"
          icon="navigate-circle-outline"
          active={tab === "active"}
          count={activeTrips.length}
          onPress={() => setTab("active")}
        />
        <SubTab
          label="Past"
          icon="checkmark-done-circle-outline"
          active={tab === "past"}
          count={pastTrips.length}
          onPress={() => setTab("past")}
        />
      </View>

      {/* ── Content ── */}
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {displayed.length === 0 ? (
          <EmptyState tab={tab} />
        ) : (
          <>
            {/* Section header */}
            <Text style={styles.sectionLabel}>
              {tab === "active"
                ? `${activeTrips.length} TRIP${activeTrips.length !== 1 ? "S" : ""} IN PROGRESS`
                : `${pastTrips.length} COMPLETED TRIP${pastTrips.length !== 1 ? "S" : ""}`}
            </Text>

            {displayed.map(({ ride, role }) => (
              <TripCard
                key={ride.id + role}
                ride={ride}
                isCompleted={completedTripIds.includes(ride.id)}
                role={role}
                onViewTrip={() =>
                  router.push({ pathname: "/trip", params: { rideId: ride.id } })
                }
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: BG },

  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  title:  { fontSize: 28, fontFamily: "Inter_700Bold", color: "#1a3a2a", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#888", marginTop: 2 },

  pillRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  subTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
  },
  subTabActive: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },
  subTabTxt:       { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#666" },
  subTabTxtActive: { color: "#fff" },
  countBadge: {
    backgroundColor: "#e8e8e8",
    borderRadius: 999,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  countBadgeActive:    { backgroundColor: "rgba(255,255,255,0.25)" },
  countBadgeTxt:       { fontSize: 11, fontFamily: "Inter_700Bold", color: "#555" },
  countBadgeTxtActive: { color: "#fff" },

  scroll: { paddingHorizontal: 16, paddingTop: 4, gap: 12 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#aaa",
    letterSpacing: 1.2,
    marginBottom: 4,
    marginTop: 4,
  },

  // Card
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  cardCompleted: { opacity: 0.88 },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexWrap: "wrap",
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  rolePillTxt: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  donePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#e8f5e9",
  },
  donePillTxt: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: SUCCESS },

  cardBody: { padding: 14, gap: 12 },

  authorRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar:    { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  avatarLetter: { fontSize: 18, fontFamily: "Inter_700Bold" },
  authorName: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#1a3a2a" },
  dateTime:   { fontSize: 12, fontFamily: "Inter_400Regular", color: "#888", marginTop: 1 },
  companionBadge: {
    marginLeft: "auto",
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "#fff0e8",
    alignItems: "center", justifyContent: "center",
  },

  routeRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "nowrap" },
  dot:      { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  routeTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#333", flex: 1 },
  routeArrow: { paddingHorizontal: 2 },

  note: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#999", fontStyle: "italic" },

  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: PRIMARY,
    borderRadius: 999,
    paddingVertical: 12,
  },
  viewBtnTxt: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },

  completedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#e8f5e9",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  completedTxt: { fontSize: 13, fontFamily: "Inter_500Medium", color: SUCCESS },

  pendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  pendingTxt: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#666" },

  // Empty state
  empty: { alignItems: "center", paddingTop: 60, paddingHorizontal: 32, gap: 12 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#333", textAlign: "center" },
  emptySub:   { fontSize: 14, fontFamily: "Inter_400Regular", color: "#999", textAlign: "center", lineHeight: 21 },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: PRIMARY,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  emptyBtnTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
