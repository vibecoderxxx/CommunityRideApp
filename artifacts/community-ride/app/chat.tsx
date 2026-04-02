import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChatMessage, useChat } from "@/context/ChatContext";
import { useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const PRIMARY = "#3d8b5f";

export default function ChatScreen() {
  const { rideId, driverName } = useLocalSearchParams<{
    rideId: string;
    driverName: string;
  }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rideChats, sendRideMessage } = useChat();
  const { rides } = useRides();
  const { userName } = useUser();
  const [text, setText] = useState("");
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const ride = rides.find((r) => r.id === rideId);
  const otherName = driverName || ride?.authorName || "Driver";
  const messages: ChatMessage[] = rideId ? (rideChats[rideId] ?? []) : [];

  const seedMessages: ChatMessage[] =
    messages.length === 0
      ? [
          {
            id: "seed-driver",
            authorName: otherName,
            text: "Hi! I've confirmed the ride. I'll be there a few minutes early 👋",
            timestamp: Date.now() - 1000 * 60 * 8,
          },
        ]
      : [];

  const displayed = [...seedMessages, ...messages];

  useEffect(() => {
    setTimeout(
      () => listRef.current?.scrollToEnd({ animated: false }),
      200
    );
  }, [displayed.length]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || !rideId) return;
    setText("");
    await sendRideMessage(rideId, trimmed, userName || "You");
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerAvatar}>
          <Text style={styles.headerAvatarTxt}>
            {otherName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerName, { color: colors.foreground }]}>
            {otherName}
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            {ride ? `${ride.from} → ${ride.to}` : "Ride chat"}
          </Text>
        </View>
        <View style={[styles.onlineDot, { backgroundColor: "#27ae60" }]} />
      </View>

      {/* Messages */}
      <FlatList<ChatMessage>
        ref={listRef}
        data={displayed}
        keyExtractor={(m) => m.id}
        contentContainerStyle={[
          styles.messageList,
          { paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => {
          const isMe = item.authorName === (userName || "You");
          const prevMsg = displayed[index - 1];
          const showName =
            !isMe &&
            (!prevMsg || prevMsg.authorName !== item.authorName);
          return (
            <MessageBubble
              msg={item}
              isMe={isMe}
              showName={showName}
              colors={colors}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons
              name="chat-outline"
              size={44}
              color={colors.mutedForeground}
            />
            <Text
              style={[styles.emptyText, { color: colors.mutedForeground }]}
            >
              Send the first message
            </Text>
          </View>
        }
      />

      {/* Input bar */}
      <View
        style={[
          styles.inputBar,
          {
            paddingBottom: Math.max(insets.bottom, 12),
            backgroundColor: colors.card,
            borderTopColor: colors.border,
          },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              color: colors.foreground,
            },
          ]}
          placeholder="Type a message…"
          placeholderTextColor={colors.mutedForeground}
          value={text}
          onChangeText={setText}
          multiline
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!text.trim()}
          style={[
            styles.sendBtn,
            { backgroundColor: text.trim() ? PRIMARY : colors.muted },
          ]}
          activeOpacity={0.85}
        >
          <Feather
            name="send"
            size={18}
            color={text.trim() ? "#fff" : colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function MessageBubble({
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

  return (
    <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
      {!isMe && (
        <View style={[styles.avatar, { backgroundColor: PRIMARY + "22" }]}>
          <Text style={[styles.avatarTxt, { color: PRIMARY }]}>
            {msg.authorName.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={{ maxWidth: "75%", gap: 2 }}>
        {showName && (
          <Text
            style={[styles.bubbleName, { color: colors.mutedForeground }]}
          >
            {msg.authorName}
          </Text>
        )}
        <View
          style={[
            styles.bubble,
            isMe
              ? { backgroundColor: PRIMARY }
              : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
          ]}
        >
          <Text
            style={[
              styles.bubbleText,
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PRIMARY + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatarTxt: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: PRIMARY,
  },
  headerName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.2,
  },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  onlineDot: { width: 9, height: 9, borderRadius: 5 },

  messageList: { padding: 16, gap: 4 },
  emptyWrap: {
    alignItems: "center",
    gap: 12,
    paddingTop: 60,
  },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },

  bubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 8,
  },
  bubbleRowMe: { flexDirection: "row-reverse" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },
  bubbleName: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    marginLeft: 4,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 21 },
  bubbleTime: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginLeft: 4,
    marginTop: 2,
  },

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
  input: {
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
});
