import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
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

interface RideCardProps {
  ride: Ride;
  currentUser: string;
  onAccept: (rideId: string) => void;
  showActions?: boolean;
}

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
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalCard,
            { backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <View
            style={[
              styles.modalIconWrap,
              { backgroundColor: colors.primary + "15" },
            ]}
          >
            <MaterialCommunityIcons
              name="account-circle"
              size={48}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>
            Contact {authorName}
          </Text>
          <Text style={[styles.modalText, { color: colors.mutedForeground }]}>
            In the full app, you would be connected directly with {authorName}. Accept the ride first to get their contact details.
          </Text>

          <TouchableOpacity
            style={[
              styles.modalPrimaryBtn,
              { backgroundColor: colors.primary, borderRadius: colors.radius },
            ]}
            onPress={onClose}
          >
            <Text style={styles.modalPrimaryBtnText}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const COMPANION_ICONS: Record<CompanionMode, string> = {
  car: "car-side",
  bus: "bus",
  bike: "bicycle",
  walk: "walk",
};
const COMPANION_LABELS: Record<CompanionMode, string> = {
  car: "Wants a companion by car",
  bus: "Wants a companion by bus",
  bike: "Wants a companion by bike",
  walk: "Wants a companion on foot",
};

function CompanionBadge({
  mode,
  colors,
}: {
  mode?: CompanionMode;
  colors: any;
}) {
  const icon = mode ? COMPANION_ICONS[mode] : "account-group";
  const label = mode ? COMPANION_LABELS[mode] : "Looking for a travel companion";
  return (
    <View
      style={[
        companionStyles.wrap,
        {
          backgroundColor: colors.primary + "12",
          borderColor: colors.primary + "30",
          borderRadius: colors.radius / 2,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon as any} size={16} color={colors.primary} />
      <Text style={[companionStyles.text, { color: colors.primary }]}>
        {label}
      </Text>
    </View>
  );
}

const companionStyles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    marginBottom: 4,
  },
  text: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
});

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
    scale.value = withSpring(0.97, { damping: 15 }, () => {
      scale.value = withSpring(1, { damping: 15 });
    });
    setJustAccepted(true);
    onAccept(ride.id);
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

  const borderColor = isRequest ? colors.accent + "60" : colors.primary + "40";
  const badgeColor = isRequest ? colors.accent : colors.primary;
  const badgeLabel = isRequest ? "Needs a Ride" : "Offering a Ride";
  const badgeIcon = isRequest ? "hand-wave" : "car-arrow-right";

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
              borderColor,
              borderRadius: colors.radius,
              borderLeftColor: badgeColor,
            },
          ]}
        >
          {/* Badge + author row */}
          <View style={styles.topRow}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: badgeColor + "18",
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={badgeIcon as any}
                size={13}
                color={badgeColor}
              />
              <Text style={[styles.badgeText, { color: badgeColor }]}>
                {badgeLabel}
              </Text>
            </View>
            {isAccepted && (
              <View
                style={[
                  styles.confirmedBadge,
                  {
                    backgroundColor: colors.success + "20",
                    borderRadius: colors.radius / 2,
                  },
                ]}
              >
                <Feather name="check-circle" size={12} color={colors.success} />
                <Text style={[styles.confirmedText, { color: colors.success }]}>
                  Confirmed
                </Text>
              </View>
            )}
          </View>

          <Text style={[styles.authorName, { color: colors.foreground }]}>
            {ride.authorName}
            {isOwn ? (
              <Text style={[styles.youLabel, { color: colors.mutedForeground }]}>
                {" "}(you)
              </Text>
            ) : null}
          </Text>

          {/* Route display */}
          <View
            style={[
              styles.routeBox,
              {
                backgroundColor: colors.background,
                borderRadius: colors.radius / 2,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.routeRow}>
              <View
                style={[styles.routeDot, { backgroundColor: colors.primary }]}
              />
              <View style={styles.routeText}>
                <Text style={[styles.routeLabel, { color: colors.mutedForeground }]}>
                  From
                </Text>
                <Text
                  style={[styles.routePlace, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {ride.from}
                </Text>
              </View>
            </View>
            <View
              style={[styles.routeDivider, { borderLeftColor: colors.border }]}
            />
            <View style={styles.routeRow}>
              <View
                style={[styles.routeDot, { backgroundColor: colors.accent }]}
              />
              <View style={styles.routeText}>
                <Text style={[styles.routeLabel, { color: colors.mutedForeground }]}>
                  To
                </Text>
                <Text
                  style={[styles.routePlace, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {ride.to}
                </Text>
              </View>
            </View>
          </View>

          {/* Time + seats row */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Feather name="calendar" size={14} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.foreground }]}>
                {ride.date}
              </Text>
            </View>
            <View style={[styles.metaDot, { backgroundColor: colors.border }]} />
            <View style={styles.metaItem}>
              <Feather name="clock" size={14} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.foreground }]}>
                {ride.time}
              </Text>
            </View>
            {ride.seats !== undefined && (
              <>
                <View
                  style={[styles.metaDot, { backgroundColor: colors.border }]}
                />
                <View style={styles.metaItem}>
                  <Feather name="users" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.metaText, { color: colors.foreground }]}>
                    {ride.seats} {ride.seats === 1 ? "seat" : "seats"}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Note */}
          {ride.note ? (
            <View
              style={[
                styles.noteBox,
                {
                  backgroundColor: colors.muted,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather
                name="message-circle"
                size={14}
                color={colors.mutedForeground}
              />
              <Text style={[styles.noteText, { color: colors.mutedForeground }]}>
                {ride.note}
              </Text>
            </View>
          ) : null}

          {/* Travel Companion badge */}
          {ride.wantsCompanion && ride.type === "request" && (
            <CompanionBadge mode={ride.companionMode} colors={colors} />
          )}

          {/* Actions */}
          {showActions && !isOwn && !isAccepted && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[
                  styles.acceptBtn,
                  {
                    backgroundColor: isRequest ? colors.accent : colors.primary,
                    borderRadius: colors.radius,
                  },
                ]}
                onPress={handleAccept}
                activeOpacity={0.8}
              >
                <Feather name="check-circle" size={19} color="#fff" />
                <Text style={styles.acceptBtnText}>
                  {isRequest
                    ? ride.wantsCompanion
                      ? "Be Their Companion"
                      : "Offer Help"
                    : "Join This Ride"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.contactBtn,
                  {
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                    backgroundColor: colors.secondary,
                  },
                ]}
                onPress={handleContact}
                activeOpacity={0.8}
              >
                <Feather name="phone" size={19} color={colors.primary} />
                <Text style={[styles.contactBtnText, { color: colors.primary }]}>
                  Contact
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Confirmed state */}
          {isAccepted && (
            <View
              style={[
                styles.confirmedRow,
                {
                  backgroundColor: colors.success + "15",
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather name="check-circle" size={16} color={colors.success} />
              <Text style={[styles.confirmedFullText, { color: colors.success }]}>
                {ride.acceptedBy === currentUser || justAccepted
                  ? "You confirmed this ride — great work!"
                  : `${ride.acceptedBy} confirmed this ride`}
              </Text>
            </View>
          )}

          {/* Own ride label */}
          {isOwn && showActions && !isAccepted && (
            <View
              style={[
                styles.ownRideNote,
                {
                  backgroundColor: colors.muted,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather name="info" size={14} color={colors.mutedForeground} />
              <Text style={[styles.ownRideNoteText, { color: colors.mutedForeground }]}>
                This is your post — waiting for neighbors to respond
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  confirmedBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  confirmedText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  authorName: {
    fontSize: 19,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  youLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  routeBox: {
    padding: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 8,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  routeText: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  routePlace: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginTop: 1,
  },
  routeDivider: {
    height: 18,
    borderLeftWidth: 1.5,
    borderStyle: "dashed",
    marginLeft: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    marginBottom: 10,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
  },
  contactBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  confirmedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    marginTop: 4,
  },
  confirmedFullText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
  },
  ownRideNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    marginTop: 4,
  },
  ownRideNoteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
    textAlign: "center",
  },
  modalText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  modalPrimaryBtn: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 15,
  },
  modalPrimaryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
