import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CompanionMode, useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const TIME_OPTIONS = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];
const DATE_OPTIONS = ["Today", "Tomorrow", "This Week", "Next Week"];
const NOTE_SUGGESTIONS = [
  "Doctor appointment",
  "Grocery shopping",
  "Pharmacy pickup",
  "Bank visit",
  "Hospital visit",
  "Other errands",
];

const COMPANION_MODES: {
  key: CompanionMode;
  label: string;
  icon: string;
  desc: string;
}[] = [
  { key: "car",  label: "By Car",  icon: "car-side",     desc: "Drive together" },
  { key: "bus",  label: "By Bus",  icon: "bus",          desc: "Take the bus together" },
  { key: "bike", label: "By Bike", icon: "bicycle",      desc: "Cycle side by side" },
  { key: "walk", label: "On Foot", icon: "walk",         desc: "Walk together" },
];

export default function RequestRideScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addRide } = useRides();
  const { userName } = useUser();
  const scrollRef = useRef<ScrollView>(null);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("Today");
  const [time, setTime] = useState("10:00 AM");
  const [note, setNote] = useState("");
  const [wantsCompanion, setWantsCompanion] = useState(false);
  const [companionMode, setCompanionMode] = useState<CompanionMode>("car");
  const [submitted, setSubmitted] = useState(false);
  const [fromError, setFromError] = useState("");
  const [toError, setToError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    let hasError = false;
    if (!from.trim()) {
      setFromError("Please enter your pickup location");
      hasError = true;
    }
    if (!to.trim()) {
      setToError("Please enter your destination");
      hasError = true;
    }
    if (hasError) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setIsSubmitting(true);
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    await addRide({
      type: "request",
      authorName: userName,
      from: from.trim(),
      to: to.trim(),
      date,
      time,
      note: note.trim() || undefined,
      wantsCompanion: wantsCompanion || undefined,
      companionMode: wantsCompanion ? companionMode : undefined,
    });

    setIsSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <SuccessView
        onHome={() => router.replace("/(tabs)")}
        onFeed={() => router.replace("/(tabs)/feed")}
        colors={colors}
        wantsCompanion={wantsCompanion}
        companionMode={companionMode}
      />
    );
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: 16,
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
        },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={[
          styles.headerCard,
          { backgroundColor: colors.accent + "15", borderRadius: colors.radius },
        ]}
      >
        <MaterialCommunityIcons name="hand-wave" size={30} color={colors.accent} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Where do you need to go?
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Fill in the details and a neighbor will help you
          </Text>
        </View>
      </View>

      {/* Pickup */}
      <InputField
        label="Pickup Location"
        hint="Your home address or a nearby landmark"
        placeholder="e.g. 12 Oak Street"
        value={from}
        onChangeText={(v: string) => { setFrom(v); setFromError(""); }}
        error={fromError}
        icon="map-marker"
        iconColor={colors.primary}
        colors={colors}
        returnKeyType="next"
      />

      {/* Destination */}
      <InputField
        label="Destination"
        hint="Where do you need to get to?"
        placeholder="e.g. Central Market, City Hospital"
        value={to}
        onChangeText={(v: string) => { setTo(v); setToError(""); }}
        error={toError}
        icon="map-marker-check"
        iconColor={colors.accent}
        colors={colors}
        returnKeyType="done"
      />

      {/* Date */}
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          When do you need to go?
        </Text>
        <View style={styles.chipRow}>
          {DATE_OPTIONS.map((d) => (
            <TouchableOpacity
              key={d}
              style={[
                styles.chip,
                {
                  backgroundColor: date === d ? colors.primary : colors.secondary,
                  borderRadius: colors.radius / 2,
                  borderColor: date === d ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setDate(d)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: date === d ? "#fff" : colors.foreground },
                ]}
              >
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Time */}
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          What time?
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.timeScroll}
        >
          {TIME_OPTIONS.map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.chip,
                {
                  backgroundColor: time === t ? colors.primary : colors.secondary,
                  borderRadius: colors.radius / 2,
                  borderColor: time === t ? colors.primary : colors.border,
                  marginRight: 8,
                },
              ]}
              onPress={() => setTime(t)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: time === t ? "#fff" : colors.foreground },
                ]}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Travel Companion Section */}
      <View style={styles.fieldBlock}>
        <View
          style={[
            styles.companionToggleCard,
            {
              backgroundColor: wantsCompanion
                ? colors.primary + "10"
                : colors.card,
              borderColor: wantsCompanion ? colors.primary + "40" : colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          {/* Toggle header */}
          <TouchableOpacity
            style={styles.companionToggleRow}
            onPress={() => setWantsCompanion(!wantsCompanion)}
            activeOpacity={0.8}
          >
            <View style={styles.companionToggleLeft}>
              <View
                style={[
                  styles.companionToggleIcon,
                  {
                    backgroundColor: wantsCompanion
                      ? colors.primary + "20"
                      : colors.muted,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="account-group"
                  size={22}
                  color={wantsCompanion ? colors.primary : colors.mutedForeground}
                />
              </View>
              <View style={styles.companionToggleText}>
                <Text
                  style={[
                    styles.companionToggleTitle,
                    {
                      color: wantsCompanion
                        ? colors.primary
                        : colors.foreground,
                    },
                  ]}
                >
                  Ask for a Travel Companion
                </Text>
                <Text
                  style={[
                    styles.companionToggleSub,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {"Someone to travel with you \u2014 optional"}
                </Text>
              </View>
            </View>

            {/* Custom toggle switch */}
            <View
              style={[
                styles.toggleTrack,
                {
                  backgroundColor: wantsCompanion
                    ? colors.primary
                    : colors.muted,
                },
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  {
                    transform: [
                      { translateX: wantsCompanion ? 20 : 0 },
                    ],
                    backgroundColor: "#fff",
                  },
                ]}
              />
            </View>
          </TouchableOpacity>

          {/* Companion mode picker — only visible when toggled on */}
          {wantsCompanion && (
            <View style={styles.companionBody}>
              <View
                style={[
                  styles.companionDivider,
                  { backgroundColor: colors.border },
                ]}
              />
              <Text
                style={[
                  styles.companionModeLabel,
                  { color: colors.foreground },
                ]}
              >
                How would you like to travel?
              </Text>
              <View style={styles.companionModeGrid}>
                {COMPANION_MODES.map((mode) => {
                  const active = companionMode === mode.key;
                  return (
                    <TouchableOpacity
                      key={mode.key}
                      style={[
                        styles.modeCard,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.background,
                          borderColor: active
                            ? colors.primary
                            : colors.border,
                          borderRadius: colors.radius / 2,
                        },
                      ]}
                      onPress={() => setCompanionMode(mode.key)}
                      activeOpacity={0.8}
                    >
                      <MaterialCommunityIcons
                        name={mode.icon as any}
                        size={26}
                        color={active ? "#fff" : colors.primary}
                      />
                      <Text
                        style={[
                          styles.modeCardLabel,
                          { color: active ? "#fff" : colors.foreground },
                        ]}
                      >
                        {mode.label}
                      </Text>
                      <Text
                        style={[
                          styles.modeCardDesc,
                          {
                            color: active
                              ? "rgba(255,255,255,0.8)"
                              : colors.mutedForeground,
                          },
                        ]}
                      >
                        {mode.desc}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Note */}
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          What's the reason?{" "}
          <Text style={[styles.optional, { color: colors.mutedForeground }]}>
            (optional)
          </Text>
        </Text>
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          This helps your neighbor understand your needs
        </Text>
        <View style={styles.chipRow}>
          {NOTE_SUGGESTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    note === s ? colors.secondary : colors.muted,
                  borderRadius: colors.radius / 2,
                  borderColor: note === s ? colors.primary : "transparent",
                },
              ]}
              onPress={() => setNote(note === s ? "" : s)}
            >
              <Text style={[styles.chipText, { color: colors.foreground }]}>
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={[
            styles.textArea,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
              borderRadius: colors.radius,
            },
          ]}
          value={note}
          onChangeText={setNote}
          placeholder="Or type your own note..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Summary preview */}
      {from.trim() && to.trim() && (
        <View
          style={[
            styles.summary,
            {
              backgroundColor: colors.primary + "10",
              borderRadius: colors.radius,
              borderColor: colors.primary + "30",
            },
          ]}
        >
          <Text style={[styles.summaryTitle, { color: colors.primary }]}>
            Your request
          </Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>
            From: {from.trim()}
          </Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>
            To: {to.trim()}
          </Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>
            {date} at {time}
          </Text>
          {wantsCompanion && (
            <Text style={[styles.summaryLine, { color: colors.primary }]}>
              + Travel companion{" "}
              {
                {
                  car: "by car",
                  bus: "by bus",
                  bike: "by bike",
                  walk: "on foot",
                }[companionMode]
              }
            </Text>
          )}
          {note ? (
            <Text
              style={[styles.summaryLine, { color: colors.mutedForeground }]}
            >
              Note: {note}
            </Text>
          ) : null}
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.submitBtn,
          {
            backgroundColor: isSubmitting ? colors.muted : colors.accent,
            borderRadius: colors.radius,
          },
        ]}
        onPress={handleSubmit}
        disabled={isSubmitting}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="hand-wave" size={22} color="#fff" />
        <Text style={styles.submitBtnText}>Post My Ride Request</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InputField({
  label,
  hint,
  placeholder,
  value,
  onChangeText,
  error,
  icon,
  iconColor,
  colors,
  returnKeyType,
}: any) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      {hint && (
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>{hint}</Text>
      )}
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.destructive : colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={22}
          color={iconColor}
          style={styles.inputIcon}
        />
        <TextInput
          style={[styles.inputField, { color: colors.foreground }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          returnKeyType={returnKeyType}
        />
        {value.trim().length > 0 && (
          <Feather
            name="check-circle"
            size={18}
            color={colors.success}
            style={{ marginRight: 12 }}
          />
        )}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={14} color={colors.destructive} />
          <Text style={[styles.errorText, { color: colors.destructive }]}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function SuccessView({
  onHome,
  onFeed,
  colors,
  wantsCompanion,
  companionMode,
}: any) {
  const insets = useSafeAreaInsets();
  const modeLabel =
    wantsCompanion && companionMode
      ? { car: "by car", bus: "by bus", bike: "by bike", walk: "on foot" }[
          companionMode as CompanionMode
        ]
      : "";

  return (
    <View
      style={[
        styles.successContainer,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + 60,
          paddingBottom: insets.bottom + 40,
        },
      ]}
    >
      <View
        style={[
          styles.successIconWrap,
          { backgroundColor: colors.accent + "15" },
        ]}
      >
        <MaterialCommunityIcons
          name={wantsCompanion ? "account-group" : "hand-wave"}
          size={64}
          color={colors.accent}
        />
      </View>
      <Text style={[styles.successTitle, { color: colors.foreground }]}>
        {wantsCompanion ? "Companion Request Posted!" : "Ride Requested!"}
      </Text>
      <Text style={[styles.successMsg, { color: colors.mutedForeground }]}>
        {wantsCompanion
          ? `Your neighbors have been notified that you're looking for someone to travel with you ${modeLabel}. They'll reach out soon!`
          : "Your neighbors have been notified. Someone nearby will reach out to help you get there."}
      </Text>

      <TouchableOpacity
        style={[
          styles.successPrimaryBtn,
          {
            backgroundColor: colors.accent,
            borderRadius: colors.radius,
          },
        ]}
        onPress={onFeed}
      >
        <Feather name="list" size={20} color="#fff" />
        <Text style={styles.successPrimaryBtnText}>View Community Feed</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.successSecondaryBtn} onPress={onHome}>
        <Text style={[styles.successSecondaryText, { color: colors.primary }]}>
          Back to Home
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20 },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    marginBottom: 24,
  },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 3 },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  fieldBlock: { marginBottom: 22 },
  label: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 6 },
  hint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
    marginTop: -2,
  },
  optional: { fontFamily: "Inter_400Regular", fontSize: 15 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  inputField: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_500Medium",
    paddingVertical: 14,
  },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1.5, borderRadius: 999 },
  chipText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  timeScroll: { marginTop: 2 },
  textArea: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 14,
    borderWidth: 1.5,
    minHeight: 80,
    textAlignVertical: "top",
    marginTop: 10,
  },

  /* Companion section */
  companionToggleCard: {
    borderWidth: 1.5,
    overflow: "hidden",
  },
  companionToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    gap: 12,
  },
  companionToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  companionToggleIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  companionToggleText: { flex: 1 },
  companionToggleTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  companionToggleSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  toggleTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: "center",
    flexShrink: 0,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  companionBody: { paddingHorizontal: 14, paddingBottom: 14 },
  companionDivider: { height: 1, marginBottom: 14 },
  companionModeLabel: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  companionModeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  modeCard: {
    width: "47%",
    alignItems: "center",
    gap: 6,
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderWidth: 1.5,
  },
  modeCardLabel: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  modeCardDesc: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },

  summary: {
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    gap: 4,
  },
  summaryTitle: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryLine: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22 },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 18,
    borderRadius: 999,
  },
  submitBtnText: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  successContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 28,
  },
  successIconWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  successTitle: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
    textAlign: "center",
  },
  successMsg: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 36,
  },
  successPrimaryBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    marginBottom: 14,
  },
  successPrimaryBtnText: { color: "#fff", fontSize: 17, fontFamily: "Inter_700Bold" },
  successSecondaryBtn: { paddingVertical: 12 },
  successSecondaryText: { fontSize: 16, fontFamily: "Inter_500Medium" },
});
