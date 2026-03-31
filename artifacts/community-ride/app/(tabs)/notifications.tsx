import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Notification, useRides } from "@/context/RideContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

function getNotifIcon(message: string) {
  if (message.includes("offering") || message.includes("offered")) return "car-arrow-right";
  if (message.includes("needs") || message.includes("Needs") || message.includes("need")) return "hand-wave";
  if (message.includes("accepted") || message.includes("joined") || message.includes("confirmed") || message.includes("You")) return "check-circle-outline";
  return "bell-outline";
}

function getNotifColor(message: string, colors: any) {
  if (message.includes("offering") || message.includes("offered")) return colors.primary;
  if (message.includes("needs") || message.includes("Needs") || message.includes("need")) return colors.accent;
  if (message.includes("You")) return colors.success;
  return colors.primary;
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notifications, markAllRead } = useRides();

  // Auto-mark as read after 2 seconds on this screen
  useEffect(() => {
    const timer = setTimeout(() => {
      markAllRead();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const topPadding = Platform.OS === "web" ? 67 : 0;
  const unread = notifications.filter((n) => !n.read).length;

  const renderHeader = () => (
    <View style={[styles.headerContainer, { paddingTop: topPadding + 16 }]}>
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>
            Notifications
          </Text>
          {unread > 0 && (
            <Text style={[styles.unreadLabel, { color: colors.accent }]}>
              {unread} new {unread === 1 ? "update" : "updates"}
            </Text>
          )}
        </View>
        {unread > 0 && (
          <TouchableOpacity
            style={[
              styles.markAllBtn,
              { backgroundColor: colors.secondary, borderRadius: colors.radius / 2 },
            ]}
            onPress={markAllRead}
          >
            <Feather name="check" size={14} color={colors.primary} />
            <Text style={[styles.markAllText, { color: colors.primary }]}>
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View
        style={[
          styles.emptyIconWrap,
          { backgroundColor: colors.muted },
        ]}
      >
        <Feather name="bell" size={40} color={colors.mutedForeground} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        All caught up
      </Text>
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        When neighbors post rides or someone responds to yours, you'll see it here
      </Text>
    </View>
  );

  return (
    <FlatList<Notification>
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.list,
        {
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
          flexGrow: 1,
        },
      ]}
      data={notifications}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={false} tintColor={colors.primary} />
      }
      renderItem={({ item }) => {
        const iconName = getNotifIcon(item.message);
        const iconColor = getNotifColor(item.message, colors);
        return (
          <View
            style={[
              styles.notifCard,
              {
                backgroundColor: item.read ? colors.card : colors.primary + "08",
                borderColor: item.read ? colors.border : colors.primary + "30",
                borderRadius: colors.radius,
              },
            ]}
          >
            <View
              style={[
                styles.notifIconWrap,
                { backgroundColor: iconColor + "18" },
              ]}
            >
              <MaterialCommunityIcons
                name={iconName as any}
                size={22}
                color={iconColor}
              />
              {!item.read && (
                <View
                  style={[
                    styles.unreadDot,
                    { backgroundColor: colors.accent, borderColor: colors.card },
                  ]}
                />
              )}
            </View>
            <View style={styles.notifContent}>
              <Text
                style={[
                  styles.notifMessage,
                  {
                    color: colors.foreground,
                    fontFamily: item.read
                      ? "Inter_400Regular"
                      : "Inter_600SemiBold",
                  },
                ]}
              >
                {item.message}
              </Text>
              <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>
                {timeAgo(item.createdAt)}
              </Text>
            </View>
          </View>
        );
      }}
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
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  screenTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  unreadLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 4,
  },
  markAllText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  emptyContainer: {
    alignItems: "center",
    gap: 14,
    paddingTop: 60,
    paddingHorizontal: 30,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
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
  notifCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  notifIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
  },
  unreadDot: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  notifContent: {
    flex: 1,
    gap: 5,
    paddingTop: 2,
  },
  notifMessage: {
    fontSize: 15,
    lineHeight: 22,
  },
  notifTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
