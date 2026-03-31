import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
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
  const { rides, acceptRide } = useRides();
  const { userName } = useUser();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = rides.filter((r) => {
    if (filter === "requests") return r.type === "request";
    if (filter === "offers") return r.type === "offer";
    return true;
  });

  const topPadding = Platform.OS === "web" ? 67 : 0;

  const renderHeader = () => (
    <View style={[styles.headerContainer, { paddingTop: topPadding + 16 }]}>
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>
        Community Feed
      </Text>
      <Text style={[styles.screenSubtitle, { color: colors.mutedForeground }]}>
        All rides in your area
      </Text>
      <View style={styles.filters}>
        {(["all", "requests", "offers"] as Filter[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterBtn,
              {
                backgroundColor:
                  filter === f ? colors.primary : colors.secondary,
                borderRadius: colors.radius / 2,
              },
            ]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    filter === f ? colors.primaryForeground : colors.mutedForeground,
                },
              ]}
            >
              {f === "all" ? "All" : f === "requests" ? "Needs Ride" : "Offering"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="inbox" size={48} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        Nothing here yet
      </Text>
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        Be the first to post a ride request or offer
      </Text>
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
      scrollEnabled={filtered.length > 0}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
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
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 18,
  },
  filters: {
    flexDirection: "row",
    gap: 10,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  filterText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  emptyContainer: {
    alignItems: "center",
    gap: 12,
    paddingTop: 60,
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
