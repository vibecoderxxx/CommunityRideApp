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

  const topPadding = Platform.OS === "web" ? 67 : 0;

  const renderHeader = () => (
    <View style={[styles.headerContainer, { paddingTop: topPadding + 16 }]}>
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>
        Community Feed
      </Text>
      <Text style={[styles.screenSubtitle, { color: colors.mutedForeground }]}>
        {rides.length} {rides.length === 1 ? "post" : "posts"} in your area
      </Text>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.accent + "15", borderRadius: colors.radius / 2 },
          ]}
        >
          <Text style={[styles.statNum, { color: colors.accent }]}>
            {requestCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Need Rides
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.primary + "12", borderRadius: colors.radius / 2 },
          ]}
        >
          <Text style={[styles.statNum, { color: colors.primary }]}>
            {offerCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Offering Rides
          </Text>
        </View>
      </View>

      {/* Filter chips */}
      <View style={styles.filters}>
        {(
          [
            { key: "all", label: "All Posts" },
            { key: "requests", label: "Need Rides" },
            { key: "offers", label: "Offering" },
          ] as { key: Filter; label: string }[]
        ).map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  filter === key ? colors.primary : colors.secondary,
                borderRadius: colors.radius / 2,
                borderColor:
                  filter === key ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setFilter(key)}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    filter === key
                      ? colors.primaryForeground
                      : colors.foreground,
                },
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      {isLoading ? (
        <ActivityIndicator color={colors.primary} size="large" />
      ) : (
        <>
          <Feather name="inbox" size={52} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Nothing here yet
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Be the first to post a ride request or offer in your area
          </Text>
        </>
      )}
    </View>
  );

  return (
    <FlatList<Ride>
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.list,
        {
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
        },
      ]}
      data={filtered}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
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

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    flexGrow: 1,
  },
  headerContainer: {
    paddingBottom: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  statNum: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  filters: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1.5,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  emptyContainer: {
    alignItems: "center",
    gap: 12,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
});
