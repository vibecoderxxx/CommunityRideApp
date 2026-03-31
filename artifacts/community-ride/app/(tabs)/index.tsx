import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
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

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides, acceptRide } = useRides();
  const { userName } = useUser();

  const recentRequests = rides.filter((r) => r.type === "request").slice(0, 2);
  const recentOffers = rides.filter((r) => r.type === "offer").slice(0, 2);

  const topPadding = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: topPadding + 20,
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.greeting}>
        <Text style={[styles.greetingHello, { color: colors.mutedForeground }]}>
          Good day,
        </Text>
        <Text style={[styles.greetingName, { color: colors.foreground }]}>
          {userName || "Neighbor"}
        </Text>
      </View>

      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.primary + "12", borderRadius: colors.radius },
        ]}
      >
        <MaterialCommunityIcons
          name="account-group"
          size={28}
          color={colors.primary}
        />
        <Text style={[styles.heroText, { color: colors.foreground }]}>
          Someone nearby can help you — or you can help them.
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        What do you need?
      </Text>

      <View style={styles.actions}>
        <BigActionButton
          label="Request a Ride"
          sublabel="Ask a neighbor to take you somewhere"
          icon={
            <MaterialCommunityIcons name="hand-wave" size={30} color="#fff" />
          }
          onPress={() => router.push("/request")}
          variant="accent"
        />
        <BigActionButton
          label="Offer a Ride"
          sublabel="Share your trip with someone who needs it"
          icon={
            <MaterialCommunityIcons name="car-arrow-right" size={30} color="#fff" />
          }
          onPress={() => router.push("/offer")}
          variant="primary"
        />
      </View>

      <View style={styles.feedSection}>
        <View style={styles.feedHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Nearby Requests
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/feed")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>
              See all
            </Text>
          </TouchableOpacity>
        </View>

        {recentRequests.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name="search" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No nearby requests yet
            </Text>
          </View>
        ) : (
          recentRequests.map((ride) => (
            <RideCard
              key={ride.id}
              ride={ride}
              currentUser={userName}
              onAccept={(id) => acceptRide(id, userName)}
            />
          ))
        )}
      </View>

      <View style={styles.feedSection}>
        <View style={styles.feedHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Available Rides
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/feed")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>
              See all
            </Text>
          </TouchableOpacity>
        </View>

        {recentOffers.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name="map" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No rides available yet
            </Text>
          </View>
        ) : (
          recentOffers.map((ride) => (
            <RideCard
              key={ride.id}
              ride={ride}
              currentUser={userName}
              onAccept={(id) => acceptRide(id, userName)}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  greeting: {
    marginBottom: 18,
  },
  greetingHello: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  greetingName: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    marginBottom: 24,
  },
  heroText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  actions: {
    gap: 14,
    marginBottom: 30,
  },
  feedSection: {
    marginBottom: 24,
  },
  feedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  seeAll: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  emptyBox: {
    alignItems: "center",
    gap: 10,
    padding: 28,
    borderWidth: 1,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});
