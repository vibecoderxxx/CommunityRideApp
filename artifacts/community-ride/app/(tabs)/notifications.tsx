import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useRides } from "@/context/RideContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notifications, markAllRead } = useRides();

  useEffect(() => {
    const timer = setTimeout(() => {
      markAllRead();
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const topPadding = Platform.OS === "web" ? 67 : 0;

  const renderHeader = () => (
    <View style={[styles.headerContainer, { paddingTop: topPadding + 16 }]}>
      <View style={styles.titleRow}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Notifications
        </Text>
        {notifications.some((n) => !n.read) && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={[styles.markRead, { color: colors.primary }]}>
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="bell" size={48} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        All caught up
      </Text>
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        Notifications about rides in your area will appear here
      </Text>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.list,
        {
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
        },
      ]}
      data={notifications}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      showsVerticalScrollIndicator={false}
      scrollEnabled={!!notifications.length}
      renderItem={({ item }) => (
        <View
          style={[
            styles.notifCard,
            {
              backgroundColor: item.read ? colors.card : colors.primary + "10",
              borderColor: item.read ? colors.border : colors.primary + "40",
              borderRadius: colors.radius,
            },
          ]}
        >
          <View
            style={[
              styles.notifIconWrap,
              {
                backgroundColor: item.read
                  ? colors.muted
                  : colors.primary + "20",
              },
            ]}
          >
            <Feather
              name={item.read ? "bell" : "bell"}
              size={20}
              color={item.read ? colors.mutedForeground : colors.primary}
            />
            {!item.read && (
              <View
                style={[styles.unreadDot, { backgroundColor: colors.accent }]}
              />
            )}
          </View>
          <View style={styles.notifContent}>
            <Text
              style={[
                styles.notifMessage,
                { color: colors.foreground },
              ]}
            >
              {item.message}
            </Text>
            <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>
              {timeAgo(item.createdAt)}
            </Text>
          </View>
        </View>
      )}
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  screenTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  markRead: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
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
    paddingHorizontal: 20,
  },
  notifCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  notifIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  unreadDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#fff",
  },
  notifContent: {
    flex: 1,
    gap: 4,
  },
  notifMessage: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 22,
  },
  notifTime: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
