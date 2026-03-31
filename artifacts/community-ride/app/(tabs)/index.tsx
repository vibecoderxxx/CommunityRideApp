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

  const topPad =
    (Platform.OS === "web" ? 67 : insets.top) + 20;
  const bottomPad =
    (Platform.OS === "web" ? 34 : insets.bottom) + 88;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: topPad, paddingBottom: bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={false} tintColor={colors.primary} />
      }
    >
      {/* ── Greeting ── */}
      <View style={styles.greetingBlock}>
        <Text style={[styles.greetingLine, { color: colors.mutedForeground }]}>
          {getGreeting()}
        </Text>
        <Text style={[styles.greetingName, { color: colors.foreground }]}>
          {userName || "Neighbor"} 👋
        </Text>
      </View>

      {/* ── Hero card ── */}
      <View
        style={[
          styles.hero,
          { backgroundColor: colors.primary, borderRadius: colors.radius + 4 },
        ]}
      >
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Community is{"\n"}here for you</Text>
          <Text style={styles.heroSub}>
            Ask for a ride or share yours — it only takes a moment
          </Text>
        </View>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons
            name="car-multiple"
            size={56}
            color="rgba(255,255,255,0.2)"
          />
        </View>
      </View>

      {/* ── Action buttons ── */}
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        WHAT WOULD YOU LIKE TO DO?
      </Text>

      <View style={styles.actions}>
        <BigActionButton
          label="I Need a Ride"
          sublabel="Ask a neighbor for help"
          icon={
            <MaterialCommunityIcons name="hand-wave" size={28} color="#fff" />
          }
          onPress={() => router.push("/request")}
          variant="accent"
        />
        <BigActionButton
          label="I Can Give a Ride"
          sublabel="Share your journey"
          icon={
            <MaterialCommunityIcons
              name="car-arrow-right"
              size={28}
              color="#fff"
            />
          }
          onPress={() => router.push("/offer")}
          variant="primary"
        />
      </View>

      {/* ── Nearby Requests ── */}
      <SectionHeader
        title="Nearby Requests"
        onSeeAll={() => router.push("/(tabs)/feed")}
        colors={colors}
      />

      {isLoading ? (
        <ActivityIndicator
          color={colors.primary}
          style={{ marginVertical: 24 }}
        />
      ) : recentRequests.length === 0 ? (
        <EmptyCard
          icon="inbox"
          text="No ride requests nearby yet"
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

      {/* ── Available Rides ── */}
      <SectionHeader
        title="Available Rides"
        onSeeAll={() => router.push("/(tabs)/feed")}
        colors={colors}
        style={{ marginTop: 8 }}
      />

      {isLoading ? (
        <ActivityIndicator
          color={colors.primary}
          style={{ marginVertical: 24 }}
        />
      ) : recentOffers.length === 0 ? (
        <EmptyCard icon="map" text="No rides available yet" colors={colors} />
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

function SectionHeader({
  title,
  onSeeAll,
  colors,
  style,
}: {
  title: string;
  onSeeAll: () => void;
  colors: any;
  style?: any;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        {title}
      </Text>
      <TouchableOpacity
        onPress={onSeeAll}
        style={[
          styles.seeAllPill,
          { backgroundColor: colors.secondary },
        ]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={[styles.seeAllText, { color: colors.primary }]}>
          See all
        </Text>
        <Feather name="arrow-right" size={13} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

function EmptyCard({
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
        styles.emptyCard,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
        },
      ]}
    >
      <Feather name={icon as any} size={26} color={colors.mutedForeground} />
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },

  greetingBlock: { marginBottom: 24 },
  greetingLine: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  greetingName: {
    fontSize: 34,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.8,
    lineHeight: 40,
  },

  hero: {
    flexDirection: "row",
    alignItems: "center",
    padding: 22,
    marginBottom: 28,
    overflow: "hidden",
  },
  heroContent: { flex: 1 },
  heroTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: -0.4,
    lineHeight: 26,
    marginBottom: 6,
  },
  heroSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.78)",
    lineHeight: 19,
  },
  heroIcon: { marginLeft: 8 },

  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.2,
    marginBottom: 16,
  },
  actions: { gap: 12, marginBottom: 32 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  seeAllPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  seeAllText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },

  emptyCard: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderWidth: 1,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
