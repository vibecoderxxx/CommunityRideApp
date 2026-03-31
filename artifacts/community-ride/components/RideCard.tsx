import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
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

import { Ride } from "@/context/RideContext";
import { useColors } from "@/hooks/useColors";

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

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleAccept = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    scale.value = withSpring(0.97, {}, () => {
      scale.value = withSpring(1);
    });
    onAccept(ride.id);
  };

  const handleContact = () => {
    Alert.alert(
      "Contact " + ride.authorName,
      "In a real app, you would be able to call or message " +
        ride.authorName +
        " here.",
      [{ text: "OK", style: "default" }]
    );
  };

  const isAccepted = !!ride.acceptedBy;
  const isOwn = ride.authorName === currentUser;
  const isRequest = ride.type === "request";

  const cardBg = isRequest
    ? colors.secondary
    : colors.card;

  const badgeColor = isRequest ? colors.accent : colors.primary;
  const badgeLabel = isRequest ? "Needs Ride" : "Offering Ride";

  return (
    <Animated.View style={[animStyle]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.badge,
              { backgroundColor: badgeColor, borderRadius: colors.radius / 2 },
            ]}
          >
            <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>
              {badgeLabel}
            </Text>
          </View>
          {isAccepted && (
            <View
              style={[
                styles.acceptedBadge,
                {
                  backgroundColor: colors.success,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather name="check-circle" size={12} color="#fff" />
              <Text style={styles.acceptedText}>Confirmed</Text>
            </View>
          )}
        </View>

        <Text style={[styles.author, { color: colors.foreground }]}>
          {ride.authorName}
        </Text>

        <View style={styles.routeRow}>
          <View style={styles.locationBlock}>
            <MaterialCommunityIcons
              name="map-marker"
              size={18}
              color={colors.primary}
            />
            <Text style={[styles.locationLabel, { color: colors.mutedForeground }]}>
              From
            </Text>
          </View>
          <Text
            style={[styles.locationText, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {ride.from}
          </Text>
        </View>

        <View style={styles.routeArrow}>
          <View
            style={[styles.verticalLine, { backgroundColor: colors.border }]}
          />
          <Feather
            name="arrow-down"
            size={16}
            color={colors.mutedForeground}
          />
          <View
            style={[styles.verticalLine, { backgroundColor: colors.border }]}
          />
        </View>

        <View style={styles.routeRow}>
          <View style={styles.locationBlock}>
            <MaterialCommunityIcons
              name="map-marker-check"
              size={18}
              color={colors.accent}
            />
            <Text style={[styles.locationLabel, { color: colors.mutedForeground }]}>
              To
            </Text>
          </View>
          <Text
            style={[styles.locationText, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {ride.to}
          </Text>
        </View>

        <View style={[styles.timeRow, { borderTopColor: colors.border }]}>
          <Feather name="calendar" size={15} color={colors.mutedForeground} />
          <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
            {ride.date}
          </Text>
          <Feather name="clock" size={15} color={colors.mutedForeground} />
          <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
            {ride.time}
          </Text>
          {ride.seats !== undefined && (
            <>
              <Feather name="users" size={15} color={colors.mutedForeground} />
              <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
                {ride.seats} seats
              </Text>
            </>
          )}
        </View>

        {ride.note ? (
          <View
            style={[
              styles.noteBox,
              { backgroundColor: colors.muted, borderRadius: colors.radius / 2 },
            ]}
          >
            <Feather name="message-circle" size={14} color={colors.mutedForeground} />
            <Text style={[styles.noteText, { color: colors.mutedForeground }]}>
              {ride.note}
            </Text>
          </View>
        ) : null}

        {showActions && !isOwn && !isAccepted && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.acceptBtn,
                {
                  backgroundColor: colors.primary,
                  borderRadius: colors.radius,
                },
              ]}
              onPress={handleAccept}
              activeOpacity={0.8}
            >
              <Feather name="check-circle" size={18} color="#fff" />
              <Text style={styles.acceptBtnText}>
                {isRequest ? "Offer Help" : "Join Ride"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.contactBtn,
                {
                  backgroundColor: colors.secondary,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                },
              ]}
              onPress={handleContact}
              activeOpacity={0.8}
            >
              <Feather name="phone" size={18} color={colors.primary} />
              <Text style={[styles.contactBtnText, { color: colors.primary }]}>
                Contact
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {isAccepted && ride.acceptedBy && (
          <View
            style={[
              styles.acceptedInfo,
              {
                backgroundColor: colors.success + "20",
                borderRadius: colors.radius / 2,
              },
            ]}
          >
            <Feather name="check-circle" size={14} color={colors.success} />
            <Text style={[styles.acceptedInfoText, { color: colors.success }]}>
              {ride.acceptedBy === currentUser
                ? "You confirmed this ride"
                : `${ride.acceptedBy} confirmed`}
            </Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  acceptedBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  acceptedText: {
    fontSize: 12,
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },
  author: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 70,
  },
  locationLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  locationText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  routeArrow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 9,
    gap: 4,
    marginVertical: 2,
  },
  verticalLine: {
    width: 1,
    height: 8,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexWrap: "wrap",
  },
  timeText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginRight: 6,
  },
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    marginTop: 10,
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
    marginTop: 14,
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
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 1.5,
  },
  contactBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  acceptedInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    marginTop: 10,
  },
  acceptedInfoText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
