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
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? "Yesterday" : `${days}d ago`;
}

function getNotifMeta(
  message: string,
  colors: any
): { icon: string; color: string } {
  if (message.toLowerCase().includes("companion"))
    return { icon: "account-group", color: colors.primary };
  if (
    message.toLowerCase().includes("offer") ||
    message.toLowerCase().includes("offering")
  )
    return { icon: "car-arrow-right", color: colors.primary };
  if (
    message.toLowerCase().includes("need") ||
    message.toLowerCase().includes("needs")
  )
    return { icon: "hand-wave", color: colors.accent };
  if (
    message.toLowerCase().includes("you offered") ||
    message.toLowerCase().includes("you joined") ||
    message.startsWith("You")
  )
    return { icon: "check-circle-outline", color: colors.success };
  return { icon: "bell-outline", color: colors.primary };
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notifications, markAllRead } = useRides();

  useEffect(() => {
    const timer = setTimeout(() => {
      markAllRead();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const topPad = (Platform.OS === "web" ? 67 : insets.top) + 20;
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 88;
  const unread = notifications.filter((n) => !n.read).length;

  const Header = () => (
    <View style={{ paddingTop: topPad, paddingBottom: 20 }}>
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>
            Alerts
          </Text>
          {unread > 0 && (
            <View style={styles.unreadRow}>
              <View
                style={[
                  styles.unreadDotLarge,
                  { backgroundColor: colors.accent },
                ]}
              />
              <Text style={[styles.unreadLabel, { color: colors.accent }]}>
                {unread} new
              </Text>
            </View>
          )}
        </View>
        {unread > 0 && (
          <TouchableOpacity
            style={[
              styles.markAllBtn,
              {
                backgroundColor: colors.secondary,
                borderColor: colors.border,
              },
            ]}
            onPress={markAllRead}
          >
            <Feather name="check" size={13} color={colors.primary} />
            <Text style={[styles.markAllText, { color: colors.primary }]}>
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const Empty = () => (
    <View style={styles.emptyWrap}>
      <View style={[styles.emptyIconWrap, { backgroundColor: colors.muted }]}>
        <Feather name="bell" size={40} color={colors.mutedForeground} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        All caught up
      </Text>
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
        When neighbors post rides or respond to yours, you'll see it here
      </Text>
    </View>
  );

  return (
    <FlatList<Notification>
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.list, { paddingBottom: bottomPad, flexGrow: 1 }]}
      data={notifications}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={Header}
      ListEmptyComponent={Empty}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={false} tintColor={colors.primary} />
      }
      renderItem={({ item }) => {
        const { icon, color } = getNotifMeta(item.message, colors);
        return (
          <View
            style={[
              styles.notifCard,
              {
                backgroundColor: item.read ? colors.card : colors.primary + "08",
                borderColor: item.read ? colors.border : colors.primary + "25",
                borderRadius: colors.radius,
              },
            ]}
          >
            <View
              style={[
                styles.notifIconWrap,
                { backgroundColor: color + "18" },
              ]}
            >
              <MaterialCommunityIcons name={icon as any} size={22} color={color} />
              {!item.read && (
                <View
                  style={[
                    styles.unreadDot,
                    {
                      backgroundColor: colors.accent,
                      borderColor: item.read ? colors.card : colors.primary + "08",
                    },
                  ]}
                />
              )}
            </View>
            <View style={styles.notifContent}>
              <Text
                style={[
                  styles.notifMsg,
                  {
                    color: colors.foreground,
                    fontFamily: item.read ? "Inter_400Regular" : "Inter_600SemiBold",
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
  list: { paddingHorizontal: 20 },

  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  screenTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.8,
    marginBottom: 4,
  },
  unreadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  unreadDotLarge: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  unreadLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  markAllText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },

  emptyWrap: {
    alignItems: "center",
    gap: 12,
    paddingTop: 56,
    paddingHorizontal: 32,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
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
    top: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
  notifContent: { flex: 1, gap: 4, paddingTop: 2 },
  notifMsg: { fontSize: 14, lineHeight: 21 },
  notifTime: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
