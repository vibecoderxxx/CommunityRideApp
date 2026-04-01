import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import RideCard from "@/components/RideCard";
import { ChatMessage, useChat } from "@/context/ChatContext";
import { Ride, useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

type FeedTab = "rides" | "chat";
type Filter = "all" | "requests" | "offers";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "requests", label: "Need Rides" },
  { key: "offers", label: "Offering" },
];

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rides, acceptRide, isLoading } = useRides();
  const { userName, addPoints, updateStats } = useUser();
  const { communityMessages, sendCommunityMessage } = useChat();
  const [feedTab, setFeedTab] = useState<FeedTab>("rides");
  const [filter, setFilter] = useState<Filter>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [chatText, setChatText] = useState("");
  const chatListRef = useRef<FlatList<ChatMessage>>(null);

  const topPad  = (Platform.OS === "web" ? 67 : insets.top) + 20;
  const tabBarH = Platform.OS === "web" ? 67 : 0;
  const bottomPad = tabBarH + insets.bottom + 88;

  const filtered = rides.filter((r) => {
    if (filter === "requests") return r.type === "request";
    if (filter === "offers") return r.type === "offer";
    return true;
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((res) => setTimeout(res, 800));
    setRefreshing(false);
  };

  const handleAccept = async (rideId: string) => {
    const ride = rides.find((r) => r.id === rideId);
    await acceptRide(rideId, userName);
    if (ride) {
      const isCompanion = ride.wantsCompanion;
      const pts = isCompanion ? 20 : ride.type === "request" ? 10 : 5;
      const why = isCompanion
        ? "Accepted a companion request"
        : ride.type === "request"
        ? "Helped a neighbour"
        : "Joined a ride";
      await addPoints(pts, why);
      await updateStats({ ridesHelped: 1 });
    }
  };

  const handleSendChat = async () => {
    const trimmed = chatText.trim();
    if (!trimmed) return;
    setChatText("");
    await sendCommunityMessage(trimmed, userName || "You");
    setTimeout(
      () => chatListRef.current?.scrollToEnd({ animated: true }),
      100
    );
  };

  useEffect(() => {
    if (feedTab === "chat") {
      setTimeout(
        () => chatListRef.current?.scrollToEnd({ animated: false }),
        250
      );
    }
  }, [feedTab, communityMessages.length]);

  const TabSwitcher = (
    <View style={[styles.tabRow, { backgroundColor: colors.background }]}>
      {(["rides", "chat"] as FeedTab[]).map((t) => {
        const active = feedTab === t;
        return (
          <TouchableOpacity
            key={t}
            style={[
              styles.tabPill,
              active && { backgroundColor: "#2d7a4f" },
              !active && {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1.5,
              },
            ]}
            onPress={() => setFeedTab(t)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name={t === "rides" ? "car-multiple" : "chat-outline"}
              size={20}
              color={active ? "#fff" : colors.mutedForeground}
            />
            <Text
              style={[
                styles.tabPillTxt,
                { color: active ? "#fff" : colors.mutedForeground },
              ]}
            >
              {t === "rides" ? "Rides" : "Community Chat"}
            </Text>
            {t === "chat" && (
              <View
                style={[
                  styles.tabBadge,
                  {
                    backgroundColor: active
                      ? "rgba(255,255,255,0.25)"
                      : "#2d7a4f22",
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: "Inter_700Bold",
                    color: active ? "#fff" : "#2d7a4f",
                  }}
                >
                  {communityMessages.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  /* ── CHAT TAB ── */
  if (feedTab === "chat") {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Fixed header */}
        <View
          style={[
            styles.chatHeader,
            {
              paddingTop: topPad - 8,
              backgroundColor: colors.background,
            },
          ]}
        >
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>
            Community Feed
          </Text>
          {TabSwitcher}
          <View
            style={[
              styles.chatHeaderInfo,
              { backgroundColor: "#e6f5ed", borderRadius: 10 },
            ]}
          >
            <MaterialCommunityIcons
              name="account-group"
              size={16}
              color="#2d7a4f"
            />
            <Text style={styles.chatHeaderInfoTxt}>
              Open chat for everyone in your area
            </Text>
          </View>
        </View>

        {/* Messages */}
        <FlatList<ChatMessage>
          ref={chatListRef}
          data={communityMessages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={[
            styles.msgList,
            { paddingBottom: bottomPad },
          ]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isMe = item.authorName === (userName || "You");
            const prev = communityMessages[index - 1];
            const showName = !isMe && (!prev || prev.authorName !== item.authorName);
            return (
              <CommBubble
                msg={item}
                isMe={isMe}
                showName={showName}
                colors={colors}
              />
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyChatWrap}>
              <MaterialCommunityIcons
                name="chat-outline"
                size={44}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.emptyChatTxt, { color: colors.mutedForeground }]}
              >
                Be the first to say hello!
              </Text>
            </View>
          }
        />

        {/* Input */}
        <View
          style={[
            styles.inputBar,
            {
              bottom: tabBarH,
              paddingBottom: Math.max(insets.bottom, 12),
              backgroundColor: colors.card,
              borderTopColor: colors.border,
            },
          ]}
        >
          <TextInput
            style={[
              styles.chatInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="Message the community…"
            placeholderTextColor={colors.mutedForeground}
            value={chatText}
            onChangeText={setChatText}
            multiline
            returnKeyType="send"
            onSubmitEditing={handleSendChat}
          />
          <TouchableOpacity
            onPress={handleSendChat}
            disabled={!chatText.trim()}
            style={[
              styles.sendBtn,
              {
                backgroundColor: chatText.trim() ? "#2d7a4f" : colors.muted,
              },
            ]}
            activeOpacity={0.85}
          >
            <Feather
              name="send"
              size={18}
              color={chatText.trim() ? "#fff" : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  /* ── RIDES TAB ── */
  const Header = () => (
    <View style={{ paddingTop: topPad - 8, paddingBottom: 16 }}>
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>
        Community Feed
      </Text>
      <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
        {rides.length} {rides.length === 1 ? "post" : "posts"} in your area
      </Text>
      {TabSwitcher}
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
                  backgroundColor: active ? "#2d7a4f" : colors.card,
                  borderColor: active ? "#2d7a4f" : colors.border,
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
        <ActivityIndicator color="#2d7a4f" size="large" />
      ) : (
        <>
          <View
            style={[styles.emptyIconWrap, { backgroundColor: colors.muted }]}
          >
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Nothing here yet
          </Text>
          <Text
            style={[styles.emptyText, { color: colors.mutedForeground }]}
          >
            Be the first to post in your area
          </Text>
        </>
      )}
    </View>
  );

  return (
    <FlatList<Ride>
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.list, { paddingBottom: bottomPad }]}
      data={filtered}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={Header}
      ListEmptyComponent={Empty}
      renderItem={({ item }) => (
        <RideCard
          ride={item}
          currentUser={userName}
          onAccept={handleAccept}
        />
      )}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor="#2d7a4f"
          colors={["#2d7a4f"]}
        />
      }
    />
  );
}

/* ── Community chat bubble ── */
function CommBubble({
  msg,
  isMe,
  showName,
  colors,
}: {
  msg: ChatMessage;
  isMe: boolean;
  showName: boolean;
  colors: any;
}) {
  const time = new Date(msg.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const COLORS = [
    "#2d7a4f",
    "#e8672a",
    "#6c63ff",
    "#d4326a",
    "#1a7aa1",
    "#8e6020",
  ];
  const avatarColor =
    COLORS[
      msg.authorName
        .split("")
        .reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length
    ];

  return (
    <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
      {!isMe && (
        <View
          style={[styles.bubbleAvatar, { backgroundColor: avatarColor + "22" }]}
        >
          <Text style={[styles.bubbleAvatarTxt, { color: avatarColor }]}>
            {msg.authorName.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={{ maxWidth: "75%", gap: 2 }}>
        {showName && (
          <Text style={[styles.bubbleName, { color: colors.mutedForeground }]}>
            {msg.authorName}
          </Text>
        )}
        <View
          style={[
            styles.bubble,
            isMe
              ? { backgroundColor: "#2d7a4f" }
              : {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
          ]}
        >
          <Text
            style={[
              styles.bubbleTxt,
              { color: isMe ? "#fff" : colors.foreground },
            ]}
          >
            {msg.text}
          </Text>
        </View>
        <Text style={[styles.bubbleTime, { color: colors.mutedForeground }]}>
          {time}
        </Text>
      </View>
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
    paddingHorizontal: 0,
  },
  screenSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },

  tabRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  tabPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  tabPillTxt: { fontSize: 15, fontFamily: "Inter_700Bold" },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },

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

  /* Chat layout */
  chatHeader: {
    paddingHorizontal: 20,
    paddingBottom: 0,
    gap: 0,
  },
  chatHeaderInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 8,
  },
  chatHeaderInfoTxt: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#2d7a4f",
    flex: 1,
  },

  msgList: { paddingHorizontal: 16, paddingTop: 8, gap: 2 },
  emptyChatWrap: { alignItems: "center", gap: 12, paddingTop: 60 },
  emptyChatTxt: { fontSize: 15, fontFamily: "Inter_400Regular" },

  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  chatInput: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    maxHeight: 110,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  /* Bubble */
  bubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 8,
  },
  bubbleRowMe: { flexDirection: "row-reverse" },
  bubbleAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubbleAvatarTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },
  bubbleName: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    marginLeft: 4,
  },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleTxt: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  bubbleTime: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginLeft: 4,
    marginTop: 2,
  },
});
