import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import RideCard from "@/components/RideCard";
import { Ride, useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "requests" | "offers";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all",      label: "All" },
  { key: "requests", label: "Need Rides" },
  { key: "offers",   label: "Offering" },
];

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides, acceptRide, isLoading } = useRides();
  const { userName } = useUser();
  const [filter, setFilter] = useState<Filter>("all");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = rides.filter((r) => {
    if (filter === "requests") return r.type === "request";
    if (filter === "offers") return r.type === "offer";
    return true;
  });

  const requestCount = rides.filter((r) => r.type === "request").length;
  const offerCount = rides.filter((r) => r.type === "offer").length;

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((res) => setTimeout(res, 800));
    setRefreshing(false);
  };

  const topPad = (Platform.OS === "web" ? 67 : insets.top) + 20;
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 88;

  const Header = () => (
    <View style={{ paddingTop: topPad, paddingBottom: 16 }}>
      {/* Title row */}
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>
        Community Feed
      </Text>
      <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
        {rides.length} {rides.length === 1 ? "post" : "posts"} in your area
      </Text>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard
          value={requestCount}
          label="Need Rides"
          color={colors.accent}
          bg={colors.accentLight}
          colors={colors}
        />
        <StatCard
          value={offerCount}
          label="Offering"
          color={colors.primary}
          bg={colors.secondary}
          colors={colors}
        />
      </View>

      {/* Filter pills */}
      <View style={styles.filterRow}>
        {FILTERS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFilter(key)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? "#fff" : colors.foreground },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const Empty = () => (
    <View style={styles.emptyWrap}>
      {isLoading ? (
        <ActivityIndicator color={colors.primary} size="large" />
      ) : (
        <>
          <View
            style={[
              styles.emptyIconWrap,
              { backgroundColor: colors.muted },
            ]}
          >
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Nothing here yet
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Be the first to post in your area
          </Text>
        </>
      )}
    </View>
  );

  return (
    <FlatList<Ride>
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.list,
        { paddingBottom: bottomPad },
      ]}
      data={filtered}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={Header}
      ListEmptyComponent={Empty}
      renderItem={({ item }) => (
        <RideCard
          ride={item}
          currentUser={userName}
          onAccept={(id) => acceptRide(id, userName)}
        />
      )}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    />
  );
}

function StatCard({
  value, label, color, bg, colors,
}: { value: number; label: string; color: string; bg: string; colors: any }) {
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: bg, borderRadius: colors.radius },
      ]}
    >
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20 },

  screenTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.8,
    marginBottom: 4,
  },
  screenSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 20,
  },

  statsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
  },
  statValue: { fontSize: 32, fontFamily: "Inter_700Bold", lineHeight: 36 },
  statLabel: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 4 },

  filterRow: { flexDirection: "row", gap: 8 },
  filterPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  filterText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  emptyWrap: {
    alignItems: "center",
    gap: 12,
    paddingTop: 56,
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
});
