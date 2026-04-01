import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { CompanionMode, Ride } from "@/context/RideContext";
import { useColors } from "@/hooks/useColors";

/* ─────────────────────── Contact modal ─────────────────────── */

function ContactModal({
  visible,
  authorName,
  onClose,
}: {
  visible: boolean;
  authorName: string;
  onClose: () => void;
}) {
  const colors = useColors();
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius + 8,
            },
          ]}
        >
          <View
            style={[
              styles.sheetAvatar,
              { backgroundColor: colors.primary + "18" },
            ]}
          >
            <MaterialCommunityIcons
              name="account-circle"
              size={52}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
            Contact {authorName}
          </Text>
          <Text style={[styles.sheetBody, { color: colors.mutedForeground }]}>
            Accept the ride first to get {authorName}'s contact details and coordinate directly.
          </Text>
          <TouchableOpacity
            style={[styles.sheetBtn, { backgroundColor: colors.primary }]}
            onPress={onClose}
          >
            <Text style={styles.sheetBtnText}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

/* ─────────────────────── Companion badge ─────────────────────── */

const COMPANION_ICONS: Record<CompanionMode, string> = {
  car: "car-side",
  bus: "bus",
  bike: "bicycle",
  walk: "walk",
};
const COMPANION_LABELS: Record<CompanionMode, string> = {
  car: "Companion by car",
  bus: "Companion by bus",
  bike: "Companion by bike",
  walk: "Companion on foot",
};

function CompanionPill({
  mode,
  colors,
}: {
  mode?: CompanionMode;
  colors: any;
}) {
  const icon = mode ? COMPANION_ICONS[mode] : "account-group";
  const label = mode ? COMPANION_LABELS[mode] : "Travel companion";
  return (
    <View
      style={[
        styles.companionPill,
        {
          backgroundColor: colors.secondary,
          borderRadius: 999,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={13}
        color={colors.primary}
      />
      <Text style={[styles.companionPillText, { color: colors.primary }]}>
        {label}
      </Text>
    </View>
  );
}

/* ─────────────────────── RideCard ─────────────────────── */

interface RideCardProps {
  ride: Ride;
  currentUser: string;
  onAccept: (rideId: string) => void;
  showActions?: boolean;
}

export default function RideCard({
  ride,
  currentUser,
  onAccept,
  showActions = true,
}: RideCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const [showContact, setShowContact] = useState(false);
  const [justAccepted, setJustAccepted] = useState(false);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleAccept = async () => {
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    scale.value = withSpring(0.97, { damping: 18 }, () => {
      scale.value = withSpring(1, { damping: 18 });
    });
    setJustAccepted(true);
    onAccept(ride.id);
    // Navigate to the active trip screen
    setTimeout(() => {
      router.push({ pathname: "/trip", params: { rideId: ride.id } });
    }, 400);
  };

  const handleContact = async () => {
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowContact(true);
  };

  const isAccepted = !!ride.acceptedBy || justAccepted;
  const isOwn = ride.authorName === currentUser;
  const isRequest = ride.type === "request";

  const accentColor = isRequest ? colors.accent : colors.primary;
  const accentLight = isRequest ? colors.accentLight : colors.secondary;

  const acceptLabel = isRequest
    ? ride.wantsCompanion
      ? "Be Their Companion"
      : "Offer Help"
    : "Join This Ride";

  return (
    <>
      <ContactModal
        visible={showContact}
        authorName={ride.authorName}
        onClose={() => setShowContact(false)}
      />

      <Animated.View style={animStyle}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              borderColor: colors.border,
            },
          ]}
        >
          {/* ── Colored top strip ── */}
          <View
            style={[
              styles.topStrip,
              {
                backgroundColor: accentLight,
                borderTopLeftRadius: colors.radius,
                borderTopRightRadius: colors.radius,
              },
            ]}
          >
            {/* Type pill */}
            <View
              style={[
                styles.typePill,
                { backgroundColor: accentColor },
              ]}
            >
              <MaterialCommunityIcons
                name={
                  isRequest
                    ? ride.wantsCompanion
                      ? "account-group"
                      : "hand-wave"
                    : "car-arrow-right"
                }
                size={12}
                color="#fff"
              />
              <Text style={styles.typePillText}>
                {isRequest
                  ? ride.wantsCompanion
                    ? "Needs a Companion"
                    : "Needs a Ride"
                  : "Offering a Ride"}
              </Text>
            </View>

            {isAccepted && (
              <View
                style={[
                  styles.confirmedPill,
                  { backgroundColor: colors.success + "25" },
                ]}
              >
                <Feather name="check-circle" size={12} color={colors.success} />
                <Text
                  style={[styles.confirmedPillText, { color: colors.success }]}
                >
                  Confirmed
                </Text>
              </View>
            )}
          </View>

          {/* ── Body ── */}
          <View style={styles.body}>
            {/* Author */}
            <View style={styles.authorRow}>
              <View
                style={[
                  styles.authorAvatar,
                  { backgroundColor: accentColor + "20" },
                ]}
              >
                <Text style={[styles.authorInitial, { color: accentColor }]}>
                  {ride.authorName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={[styles.authorName, { color: colors.foreground }]}>
                  {ride.authorName}
                  {isOwn ? (
                    <Text
                      style={[styles.youTag, { color: colors.mutedForeground }]}
                    >
                      {" "}· you
                    </Text>
                  ) : null}
                </Text>
                <Text
                  style={[styles.timeAgo, { color: colors.mutedForeground }]}
                >
                  {ride.date} · {ride.time}
                </Text>
              </View>
            </View>

            {/* Route */}
            <View
              style={[
                styles.routeBlock,
                {
                  backgroundColor: colors.background,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <View style={styles.routeRow}>
                <View
                  style={[styles.routeDot, { backgroundColor: colors.primary }]}
                />
                <View style={styles.routeTexts}>
                  <Text
                    style={[styles.routeCity, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {ride.from}
                  </Text>
                  <Text
                    style={[
                      styles.routeHint,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Pickup
                  </Text>
                </View>
              </View>

              <View style={styles.routeConnector}>
                <View
                  style={[
                    styles.connectorLine,
                    { backgroundColor: colors.border },
                  ]}
                />
              </View>

              <View style={styles.routeRow}>
                <View
                  style={[styles.routeDot, { backgroundColor: colors.accent }]}
                />
                <View style={styles.routeTexts}>
                  <Text
                    style={[styles.routeCity, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {ride.to}
                  </Text>
                  <Text
                    style={[
                      styles.routeHint,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Destination
                  </Text>
                </View>
              </View>
            </View>

            {/* Meta chips */}
            <View style={styles.metaRow}>
              {ride.seats !== undefined && (
                <View
                  style={[
                    styles.metaChip,
                    { backgroundColor: colors.muted },
                  ]}
                >
                  <Feather
                    name="users"
                    size={12}
                    color={colors.mutedForeground}
                  />
                  <Text
                    style={[styles.metaChipText, { color: colors.foreground }]}
                  >
                    {ride.seats} {ride.seats === 1 ? "seat" : "seats"}
                  </Text>
                </View>
              )}
              {ride.wantsCompanion && (
                <CompanionPill mode={ride.companionMode} colors={colors} />
              )}
            </View>

            {/* Note */}
            {ride.note ? (
              <View
                style={[
                  styles.noteRow,
                  { backgroundColor: colors.muted, borderRadius: colors.radius / 2 },
                ]}
              >
                <Feather
                  name="message-circle"
                  size={14}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[styles.noteText, { color: colors.mutedForeground }]}
                >
                  {ride.note}
                </Text>
              </View>
            ) : null}

            {/* ── Actions ── */}
            {showActions && !isOwn && !isAccepted && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[
                    styles.acceptBtn,
                    { backgroundColor: accentColor, borderRadius: 999 },
                  ]}
                  onPress={handleAccept}
                  activeOpacity={0.85}
                >
                  <Feather name="check" size={16} color="#fff" />
                  <Text style={styles.acceptBtnText}>{acceptLabel}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.contactBtn,
                    {
                      borderColor: colors.border,
                      borderRadius: 999,
                      backgroundColor: colors.background,
                    },
                  ]}
                  onPress={handleContact}
                  activeOpacity={0.8}
                >
                  <Feather name="phone" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {/* Confirmed */}
            {isAccepted && (
              <View style={{ gap: 8 }}>
                <View
                  style={[
                    styles.confirmedRow,
                    {
                      backgroundColor: colors.success + "12",
                      borderRadius: 999,
                    },
                  ]}
                >
                  <Feather name="check-circle" size={15} color={colors.success} />
                  <Text
                    style={[styles.confirmedText, { color: colors.success }]}
                  >
                    {justAccepted || ride.acceptedBy === currentUser
                      ? "You confirmed — great work!"
                      : `${ride.acceptedBy} confirmed`}
                  </Text>
                </View>
                {/* Confirmed helper: view trip + message driver */}
                {(justAccepted || ride.acceptedBy === currentUser) && (
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    <TouchableOpacity
                      style={[styles.viewTripBtn, { flex: 1, backgroundColor: colors.primary, borderRadius: 999 }]}
                      onPress={() => router.push({ pathname: "/trip", params: { rideId: ride.id } })}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="navigate" size={15} color="#fff" />
                      <Text style={styles.viewTripTxt}>View Trip</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.msgBtn, { borderColor: colors.border, borderRadius: 999, backgroundColor: colors.background }]}
                      onPress={() =>
                        router.push({
                          pathname: "/chat",
                          params: { rideId: ride.id, driverName: ride.authorName },
                        })
                      }
                      activeOpacity={0.8}
                    >
                      <Feather name="message-circle" size={17} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* Own ride */}
            {isOwn && showActions && !isAccepted && (
              <View
                style={[
                  styles.ownRow,
                  {
                    backgroundColor: colors.muted,
                    borderRadius: 999,
                  },
                ]}
              >
                <Feather name="clock" size={13} color={colors.mutedForeground} />
                <Text style={[styles.ownText, { color: colors.mutedForeground }]}>
                  Waiting for neighbors to respond
                </Text>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
  },

  /* Top strip */
  topStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexWrap: "wrap",
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  typePillText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  confirmedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  confirmedPillText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },

  /* Body */
  body: { padding: 16, gap: 12 },

  /* Author */
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  authorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  authorInitial: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  authorName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.2,
  },
  youTag: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  timeAgo: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },

  /* Route */
  routeBlock: {
    padding: 14,
    gap: 0,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  routeTexts: { flex: 1 },
  routeCity: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.2,
  },
  routeHint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  routeConnector: {
    paddingLeft: 4,
    paddingVertical: 4,
  },
  connectorLine: {
    width: 2,
    height: 16,
    borderRadius: 1,
    marginLeft: 0,
  },

  /* Meta */
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  metaChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },

  /* Companion pill */
  companionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  companionPillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  /* Note */
  noteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },

  /* Actions */
  actions: { flexDirection: "row", gap: 10 },
  acceptBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  acceptBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  contactBtn: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    alignSelf: "center",
  },

  /* View trip */
  viewTripBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  viewTripTxt: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  msgBtn: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    flexShrink: 0,
  },

  /* Confirmed / own */
  confirmedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  confirmedText: { fontSize: 14, fontFamily: "Inter_500Medium", flex: 1 },
  ownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ownText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },

  /* Modal */
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    width: "100%",
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  sheetAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  sheetBody: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  sheetBtn: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 15,
    borderRadius: 999,
  },
  sheetBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
