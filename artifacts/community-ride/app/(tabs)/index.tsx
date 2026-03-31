import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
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
  const { rides, acceptRide, isLoading } = useRides();
  const { userName } = useUser();

  const recentRequests = rides.filter((r) => r.type === "request").slice(0, 2);
  const recentOffers = rides.filter((r) => r.type === "offer").slice(0, 2);
  const topPadding = Platform.OS === "web" ? 67 : 0;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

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
      refreshControl={
        <RefreshControl refreshing={false} tintColor={colors.primary} />
      }
    >
      {/* Greeting */}
      <View style={styles.greetingBlock}>
        <Text style={[styles.greetingHello, { color: colors.mutedForeground }]}>
          {getGreeting()},
        </Text>
        <Text style={[styles.greetingName, { color: colors.foreground }]}>
          {userName || "Neighbor"}
        </Text>
      </View>

      {/* Hero banner */}
      <View
        style={[
          styles.heroBanner,
          {
            backgroundColor: colors.primary,
            borderRadius: colors.radius,
          },
        ]}
      >
        <MaterialCommunityIcons name="car-multiple" size={36} color="rgba(255,255,255,0.3)" />
        <View style={styles.heroText}>
          <Text style={styles.heroTitle}>Community is here for you</Text>
          <Text style={styles.heroSubtitle}>
            Ask for a ride or share yours — it only takes a moment
          </Text>
        </View>
      </View>

      {/* Main action buttons */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        What would you like to do?
      </Text>

      <View style={styles.actions}>
        <BigActionButton
          label="I Need a Ride"
          sublabel="Ask a neighbor to take you somewhere"
          icon={
            <MaterialCommunityIcons name="hand-wave" size={30} color="#fff" />
          }
          onPress={() => router.push("/request")}
          variant="accent"
        />
        <BigActionButton
          label="I Can Give a Ride"
          sublabel="Share your trip with someone who needs it"
          icon={
            <MaterialCommunityIcons name="car-arrow-right" size={30} color="#fff" />
          }
          onPress={() => router.push("/offer")}
          variant="primary"
        />
      </View>

      {/* Nearby Requests */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Nearby Requests
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/feed")}
          style={styles.seeAllBtn}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            See all
          </Text>
          <Feather name="chevron-right" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
      ) : recentRequests.length === 0 ? (
        <EmptyState
          icon="search"
          text="No nearby ride requests yet"
          colors={colors}
        />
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

      {/* Available Rides */}
      <View style={[styles.sectionHeader, { marginTop: 10 }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Available Rides
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/feed")}
          style={styles.seeAllBtn}
        >
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            See all
          </Text>
          <Feather name="chevron-right" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
      ) : recentOffers.length === 0 ? (
        <EmptyState icon="map" text="No rides available yet" colors={colors} />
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
    </ScrollView>
  );
}

function EmptyState({
  icon,
  text,
  colors,
}: {
  icon: string;
  text: string;
  colors: any;
}) {
  return (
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
      <Feather name={icon as any} size={28} color={colors.mutedForeground} />
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  greetingBlock: {
    marginBottom: 20,
  },
  greetingHello: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  greetingName: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    lineHeight: 36,
  },
  heroBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 20,
    marginBottom: 28,
  },
  heroText: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 19,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
  },
  seeAllText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  actions: {
    gap: 14,
    marginBottom: 30,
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
    textAlign: "center",
  },
});
