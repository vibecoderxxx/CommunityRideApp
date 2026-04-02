import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Community, CommunityMessage, CommunityRide, useCommunity } from "@/context/CommunityContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

type DetailTab = "rides" | "chat";

/* ─────────────────────────────────────────────────────── */
/*  Root screen — switches between list and detail         */
/* ─────────────────────────────────────────────────────── */
export default function FeedScreen() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>("rides");

  if (selectedId) {
    return (
      <CommunityDetail
        communityId={selectedId}
        tab={detailTab}
        setTab={setDetailTab}
        onBack={() => {
          setSelectedId(null);
          setDetailTab("rides");
        }}
      />
    );
  }

  return <CommunityList onSelect={(id) => { setSelectedId(id); setDetailTab("rides"); }} />;
}

/* ─────────────────────────────────────────────────────── */
/*  Community list — discover + joined                     */
/* ─────────────────────────────────────────────────────── */
function CommunityList({ onSelect }: { onSelect: (id: string) => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { communities, joinedIds, join, leave } = useCommunity();
  const topPad = (Platform.OS === "web" ? 67 : insets.top) + 20;
  const tabBarH = Platform.OS === "web" ? 84 : 0;

  const joined = communities.filter((c) => joinedIds.includes(c.id));
  const nearby = communities.filter((c) => !joinedIds.includes(c.id));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: tabBarH + insets.bottom + 24 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 20, marginBottom: 4 }}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Communities</Text>
        <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
          Nearby groups you can join and ride with
        </Text>
      </View>

      {/* Location pill */}
      <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
        <View style={[styles.locationPill, { backgroundColor: "#e6f5ed" }]}>
          <Feather name="map-pin" size={13} color="#2d7a4f" />
          <Text style={[styles.locationPillTxt, { color: "#2d7a4f" }]}>
            Showing communities within 2 miles
          </Text>
        </View>
      </View>

      {/* Joined section */}
      {joined.length > 0 && (
        <View style={{ marginBottom: 24 }}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, paddingHorizontal: 20 }]}>
            YOUR COMMUNITIES
          </Text>
          {joined.map((c) => (
            <CommunityCard
              key={c.id}
              community={c}
              joined
              onPress={() => onSelect(c.id)}
              onJoin={() => leave(c.id)}
              colors={colors}
            />
          ))}
        </View>
      )}

      {/* Nearby section */}
      <View>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, paddingHorizontal: 20 }]}>
          {joined.length > 0 ? "DISCOVER NEARBY" : "NEARBY COMMUNITIES"}
        </Text>
        {nearby.map((c) => (
          <CommunityCard
            key={c.id}
            community={c}
            joined={false}
            onPress={() => onSelect(c.id)}
            onJoin={() => join(c.id)}
            colors={colors}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function CommunityCard({
  community,
  joined,
  onPress,
  onJoin,
  colors,
}: {
  community: Community;
  joined: boolean;
  onPress: () => void;
  onJoin: () => void;
  colors: any;
}) {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, marginHorizontal: 20 }]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      {/* Colored header band */}
      <View style={[styles.cardBanner, { backgroundColor: community.color + "18" }]}>
        <View style={[styles.cardEmojiCircle, { backgroundColor: community.color + "28" }]}>
          <Text style={styles.cardEmoji}>{community.emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardName, { color: colors.foreground }]}>{community.name}</Text>
          <View style={styles.neighborhoodRow}>
            <Feather name="map-pin" size={11} color={community.color} />
            <Text style={[styles.cardNeighborhood, { color: community.color }]}>
              {community.neighborhood}
            </Text>
          </View>
        </View>
        {joined && (
          <View style={styles.joinedBadge}>
            <Feather name="check-circle" size={14} color="#2d7a4f" />
            <Text style={styles.joinedBadgeTxt}>Joined</Text>
          </View>
        )}
      </View>

      {/* Body */}
      <View style={styles.cardBody}>
        <Text style={[styles.cardDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
          {community.description}
        </Text>

        {/* Footer */}
        <View style={styles.cardFooter}>
          <View style={styles.cardChips}>
            <View style={[styles.chip, { backgroundColor: colors.background }]}>
              <Feather name="navigation" size={11} color={colors.mutedForeground} />
              <Text style={[styles.chipTxt, { color: colors.mutedForeground }]}>
                {community.distanceMi} mi
              </Text>
            </View>
            <View style={[styles.chip, { backgroundColor: colors.background }]}>
              <Feather name="users" size={11} color={colors.mutedForeground} />
              <Text style={[styles.chipTxt, { color: colors.mutedForeground }]}>
                {community.memberCount}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.joinBtn,
              joined
                ? { backgroundColor: "#e6f5ed", borderColor: "#2d7a4f" }
                : { backgroundColor: community.color, borderColor: community.color },
            ]}
            onPress={(e) => { e.stopPropagation?.(); onJoin(); }}
            activeOpacity={0.8}
          >
            <Text style={[styles.joinBtnTxt, { color: joined ? "#2d7a4f" : "#fff" }]}>
              {joined ? "Leave" : "Join"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

/* ─────────────────────────────────────────────────────── */
/*  Community detail — rides + chat tabs                   */
/* ─────────────────────────────────────────────────────── */
function CommunityDetail({
  communityId,
  tab,
  setTab,
  onBack,
}: {
  communityId: string;
  tab: DetailTab;
  setTab: (t: DetailTab) => void;
  onBack: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { communities, joinedIds, join, leave, communityRides, communityMessages, addRide, acceptRide, sendMessage } = useCommunity();
  const { userName } = useUser();
  const topPad = (Platform.OS === "web" ? 67 : insets.top) + 12;
  const tabBarH = Platform.OS === "web" ? 84 : 0;

  const community = communities.find((c) => c.id === communityId)!;
  const isJoined = joinedIds.includes(communityId);
  const rides = communityRides[communityId] ?? [];
  const messages = communityMessages[communityId] ?? [];

  const chatListRef = useRef<FlatList<CommunityMessage>>(null);
  const [chatText, setChatText] = useState("");

  const handleSend = async () => {
    const t = chatText.trim();
    if (!t) return;
    setChatText("");
    await sendMessage(communityId, t, userName || "You");
    setTimeout(() => chatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View
        style={[
          styles.detailHeader,
          { paddingTop: topPad, backgroundColor: colors.background, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.detailEmoji}>{community.emoji}</Text>
          <Text style={[styles.detailName, { color: colors.foreground }]}>{community.name}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.joinBtn,
            isJoined
              ? { backgroundColor: "#e6f5ed", borderColor: "#2d7a4f" }
              : { backgroundColor: community.color + "18", borderColor: community.color },
          ]}
          onPress={() => isJoined ? leave(communityId) : join(communityId)}
          activeOpacity={0.8}
        >
          <Text style={[styles.joinBtnTxt, { color: isJoined ? "#2d7a4f" : community.color }]}>
            {isJoined ? "Joined ✓" : "Join"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab switcher */}
      <View style={[styles.detailTabRow, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        {(["rides", "chat"] as DetailTab[]).map((t) => {
          const active = tab === t;
          return (
            <TouchableOpacity
              key={t}
              style={[styles.detailTabBtn, active && { borderBottomColor: community.color, borderBottomWidth: 2.5 }]}
              onPress={() => setTab(t)}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name={t === "rides" ? "car-multiple" : "chat-outline"}
                size={18}
                color={active ? community.color : colors.mutedForeground}
              />
              <Text style={[styles.detailTabTxt, { color: active ? community.color : colors.mutedForeground }]}>
                {t === "rides" ? "Rides" : "Community Chat"}
              </Text>
              {t === "chat" && messages.length > 0 && (
                <View style={[styles.tabBadge, { backgroundColor: community.color + "22" }]}>
                  <Text style={[styles.tabBadgeTxt, { color: community.color }]}>{messages.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tab content */}
      {tab === "rides" ? (
        <RidesTab
          community={community}
          rides={rides}
          userName={userName}
          onAccept={(rideId) => acceptRide(communityId, rideId, userName || "You")}
          onAddRide={(ride) => addRide(communityId, ride)}
          colors={colors}
          insets={insets}
          tabBarH={tabBarH}
          isJoined={isJoined}
          onJoin={() => join(communityId)}
        />
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <FlatList<CommunityMessage>
            ref={chatListRef}
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={[styles.msgList, { paddingBottom: 8 }]}
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            onLayout={() => chatListRef.current?.scrollToEnd({ animated: false })}
            renderItem={({ item, index }) => {
              const isMe = item.authorName === (userName || "You");
              const prev = messages[index - 1];
              const showName = !isMe && (!prev || prev.authorName !== item.authorName);
              return <ChatBubble msg={item} isMe={isMe} showName={showName} color={community.color} colors={colors} />;
            }}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons name="chat-outline" size={44} color={colors.mutedForeground} />
                <Text style={[styles.emptyTxt, { color: colors.mutedForeground }]}>
                  Be the first to say hello!
                </Text>
              </View>
            }
          />
          <View
            style={[
              styles.inputBar,
              {
                paddingBottom: Math.max(insets.bottom + tabBarH, 12),
                backgroundColor: colors.card,
                borderTopColor: colors.border,
              },
            ]}
          >
            <TextInput
              style={[styles.chatInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Message the community…"
              placeholderTextColor={colors.mutedForeground}
              value={chatText}
              onChangeText={setChatText}
              multiline
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!chatText.trim()}
              style={[styles.sendBtn, { backgroundColor: chatText.trim() ? community.color : colors.muted }]}
              activeOpacity={0.85}
            >
              <Feather name="send" size={18} color={chatText.trim() ? "#fff" : colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

/* ─────────────────────────────────────────────────────── */
/*  Rides tab                                              */
/* ─────────────────────────────────────────────────────── */
type NewRide = Omit<CommunityRide, "id" | "communityId" | "createdAt">;

function RidesTab({
  community,
  rides,
  userName,
  onAccept,
  onAddRide,
  colors,
  insets,
  tabBarH,
  isJoined,
  onJoin,
}: {
  community: Community;
  rides: CommunityRide[];
  userName: string | null;
  onAccept: (rideId: string) => void;
  onAddRide: (ride: NewRide) => Promise<void>;
  colors: any;
  insets: any;
  tabBarH: number;
  isJoined: boolean;
  onJoin: () => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<"request" | "offer">("request");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("Today");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!from.trim() || !to.trim() || !time.trim()) return;
    setSaving(true);
    await onAddRide({
      type: formType,
      authorName: userName || "You",
      from: from.trim(),
      to: to.trim(),
      date: date.trim() || "Today",
      time: time.trim(),
      note: note.trim() || undefined,
    });
    setSaving(false);
    setShowForm(false);
    setFrom(""); setTo(""); setTime(""); setNote(""); setDate("Today");
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList<CommunityRide>
        data={rides}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: tabBarH + insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="car-outline" size={44} color={colors.mutedForeground} />
            <Text style={[styles.emptyTxt, { color: colors.mutedForeground }]}>
              No rides posted yet.{"\n"}Be the first to offer or request!
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <MiniRideCard
            ride={item}
            currentUser={userName}
            color={community.color}
            colors={colors}
            onAccept={() => onAccept(item.id)}
          />
        )}
      />

      {/* Add ride FAB / form */}
      {showForm ? (
        <View style={[styles.formSheet, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom + tabBarH, 12) }]}>
          <View style={styles.formHeader}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>Post a Ride</Text>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          {/* Type toggle */}
          <View style={styles.typeRow}>
            {(["request", "offer"] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, formType === t && { backgroundColor: community.color }]}
                onPress={() => setFormType(t)}
              >
                <Text style={[styles.typeBtnTxt, { color: formType === t ? "#fff" : colors.mutedForeground }]}>
                  {t === "request" ? "Need a Ride" : "Offering a Ride"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput style={[styles.field, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background }]} placeholder="From…" placeholderTextColor={colors.mutedForeground} value={from} onChangeText={setFrom} />
          <TextInput style={[styles.field, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background }]} placeholder="To…" placeholderTextColor={colors.mutedForeground} value={to} onChangeText={setTo} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <TextInput style={[styles.field, { flex: 1, borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background }]} placeholder="Date (Today)" placeholderTextColor={colors.mutedForeground} value={date} onChangeText={setDate} />
            <TextInput style={[styles.field, { flex: 1, borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background }]} placeholder="Time (e.g. 9:00 AM)" placeholderTextColor={colors.mutedForeground} value={time} onChangeText={setTime} />
          </View>
          <TextInput style={[styles.field, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.background }]} placeholder="Note (optional)" placeholderTextColor={colors.mutedForeground} value={note} onChangeText={setNote} />
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: community.color, opacity: (!from.trim() || !to.trim() || !time.trim() || saving) ? 0.5 : 1 }]}
            onPress={handleSubmit}
            disabled={!from.trim() || !to.trim() || !time.trim() || saving}
          >
            {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitBtnTxt}>Post Ride</Text>}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.fabWrap, { bottom: tabBarH + insets.bottom + 20 }]}>
          {!isJoined && (
            <TouchableOpacity style={[styles.joinNudge, { backgroundColor: community.color }]} onPress={onJoin} activeOpacity={0.85}>
              <Text style={styles.joinNudgeTxt}>Join community to post rides</Text>
            </TouchableOpacity>
          )}
          {isJoined && (
            <TouchableOpacity style={[styles.fab, { backgroundColor: community.color }]} onPress={() => setShowForm(true)} activeOpacity={0.85}>
              <Feather name="plus" size={24} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

/* ─────────────────────────────────────────────────────── */
/*  Mini ride card                                         */
/* ─────────────────────────────────────────────────────── */
function MiniRideCard({
  ride,
  currentUser,
  color,
  colors,
  onAccept,
}: {
  ride: CommunityRide;
  currentUser: string | null;
  color: string;
  colors: any;
  onAccept: () => void;
}) {
  const isOwn = ride.authorName === (currentUser || "You");
  const isAccepted = !!ride.acceptedBy;
  const typeColor = ride.type === "request" ? "#e8672a" : "#2d7a4f";

  return (
    <View style={[styles.rideCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.rideTypeBadge, { backgroundColor: typeColor + "18" }]}>
        <Text style={[styles.rideTypeTxt, { color: typeColor }]}>
          {ride.type === "request" ? "Needs a ride" : "Offering a ride"}
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10, gap: 8 }}>
        <View style={[styles.rideAvatar, { backgroundColor: color + "22" }]}>
          <Text style={[styles.rideAvatarTxt, { color }]}>{ride.authorName.charAt(0)}</Text>
        </View>
        <Text style={[styles.rideAuthor, { color: colors.foreground }]}>{ride.authorName}</Text>
      </View>
      <View style={{ marginTop: 10, gap: 4 }}>
        <View style={styles.rideRoute}>
          <Feather name="circle" size={10} color={colors.mutedForeground} />
          <Text style={[styles.routeTxt, { color: colors.foreground }]}>{ride.from}</Text>
        </View>
        <View style={[styles.routeLine, { backgroundColor: colors.border }]} />
        <View style={styles.rideRoute}>
          <Feather name="map-pin" size={10} color={color} />
          <Text style={[styles.routeTxt, { color: colors.foreground }]}>{ride.to}</Text>
        </View>
      </View>
      <View style={[styles.rideMeta, { borderTopColor: colors.border }]}>
        <Text style={[styles.rideMetaTxt, { color: colors.mutedForeground }]}>
          {ride.date} · {ride.time}
        </Text>
        {ride.note && (
          <Text style={[styles.rideNote, { color: colors.mutedForeground }]} numberOfLines={1}>
            "{ride.note}"
          </Text>
        )}
      </View>
      {!isOwn && (
        <TouchableOpacity
          style={[
            styles.acceptBtn,
            { backgroundColor: isAccepted ? "#e6f5ed" : color, borderColor: isAccepted ? "#2d7a4f" : "transparent" },
          ]}
          onPress={onAccept}
          disabled={isAccepted}
          activeOpacity={0.85}
        >
          <Text style={[styles.acceptBtnTxt, { color: isAccepted ? "#2d7a4f" : "#fff" }]}>
            {isAccepted ? `Accepted by ${ride.acceptedBy}` : ride.type === "request" ? "Offer to Help" : "Join this Ride"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/* ─────────────────────────────────────────────────────── */
/*  Chat bubble                                            */
/* ─────────────────────────────────────────────────────── */
function ChatBubble({ msg, isMe, showName, color, colors }: { msg: CommunityMessage; isMe: boolean; showName: boolean; color: string; colors: any }) {
  const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return (
    <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
      {!isMe && (
        <View style={[styles.bubbleAvatar, { backgroundColor: color + "22" }]}>
          <Text style={[styles.bubbleAvatarTxt, { color }]}>{msg.authorName.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <View style={{ maxWidth: "75%", gap: 2 }}>
        {showName && <Text style={[styles.bubbleName, { color: colors.mutedForeground }]}>{msg.authorName}</Text>}
        <View style={[styles.bubble, isMe ? { backgroundColor: color } : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.bubbleTxt, { color: isMe ? "#fff" : colors.foreground }]}>{msg.text}</Text>
        </View>
        <Text style={[styles.bubbleTime, { color: colors.mutedForeground }]}>{time}</Text>
      </View>
    </View>
  );
}

/* ─────────────────────────────────────────────────────── */
/*  Styles                                                  */
/* ─────────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  screenTitle: { fontSize: 32, fontFamily: "Inter_700Bold", letterSpacing: -0.8, marginBottom: 4 },
  screenSub: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 16 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1, marginBottom: 10 },

  locationPill: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  locationPillTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  card: { borderRadius: 18, borderWidth: 1.5, marginBottom: 16, overflow: "hidden" },

  cardBanner: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  cardEmojiCircle: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  cardEmoji: { fontSize: 24 },
  cardName: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 3 },
  neighborhoodRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardNeighborhood: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  joinedBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#e6f5ed", borderRadius: 999 },
  joinedBadgeTxt: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#2d7a4f" },

  cardBody: { paddingHorizontal: 16, paddingBottom: 14 },
  cardDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 12 },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardChips: { flexDirection: "row", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  chipTxt: { fontSize: 12, fontFamily: "Inter_500Medium" },

  joinBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5 },
  joinBtnTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },

  /* Detail header */
  detailHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  detailEmoji: { fontSize: 16 },
  detailName: { fontSize: 18, fontFamily: "Inter_700Bold", letterSpacing: -0.4 },

  detailTabRow: { flexDirection: "row", borderBottomWidth: 1, paddingHorizontal: 8 },
  detailTabBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 14, borderBottomWidth: 2.5, borderBottomColor: "transparent" },
  detailTabTxt: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  tabBadge: { minWidth: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  tabBadgeTxt: { fontSize: 10, fontFamily: "Inter_700Bold" },

  /* Rides */
  rideCard: { borderRadius: 16, borderWidth: 1.5, padding: 14, marginBottom: 14 },
  rideTypeBadge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  rideTypeTxt: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.3 },
  rideAvatar: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  rideAvatarTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },
  rideAuthor: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  rideRoute: { flexDirection: "row", alignItems: "center", gap: 8 },
  routeLine: { width: 1, height: 12, marginLeft: 4 },
  routeTxt: { fontSize: 14, fontFamily: "Inter_400Regular" },
  rideMeta: { marginTop: 10, paddingTop: 10, borderTopWidth: 1 },
  rideMetaTxt: { fontSize: 12, fontFamily: "Inter_500Medium" },
  rideNote: { fontSize: 12, fontFamily: "Inter_400Regular", fontStyle: "italic", marginTop: 2 },
  acceptBtn: { marginTop: 12, paddingVertical: 11, borderRadius: 12, alignItems: "center", borderWidth: 1.5 },
  acceptBtnTxt: { fontSize: 14, fontFamily: "Inter_700Bold" },

  fabWrap: { position: "absolute", right: 20, alignItems: "flex-end", gap: 10 },
  fab: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.18, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 6 },
  joinNudge: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14 },
  joinNudgeTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },

  /* Form */
  formSheet: { borderTopWidth: 1, padding: 20, gap: 10 },
  formHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  formTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  typeRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: "#f0f0f0" },
  typeBtnTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  field: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular" },
  submitBtn: { paddingVertical: 14, borderRadius: 14, alignItems: "center", marginTop: 4 },
  submitBtnTxt: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },

  /* Chat */
  msgList: { paddingHorizontal: 16, paddingTop: 8, gap: 2 },
  inputBar: { flexDirection: "row", alignItems: "flex-end", gap: 10, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  chatInput: { flex: 1, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 16, paddingVertical: Platform.OS === "ios" ? 10 : 8, fontSize: 15, fontFamily: "Inter_400Regular", maxHeight: 110 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", flexShrink: 0 },

  emptyWrap: { alignItems: "center", gap: 12, paddingTop: 60, paddingHorizontal: 32 },
  emptyTxt: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },

  bubbleRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 8 },
  bubbleRowMe: { flexDirection: "row-reverse" },
  bubbleAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  bubbleAvatarTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },
  bubbleName: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginLeft: 4 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleTxt: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 21 },
  bubbleTime: { fontSize: 10, fontFamily: "Inter_400Regular", marginLeft: 4, marginTop: 2 },
});
