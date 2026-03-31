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

import { useRides } from "@/context/RideContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const TIME_OPTIONS = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM",
];
const DATE_OPTIONS = ["Today", "Tomorrow", "This Week", "Next Week"];
const SEAT_OPTIONS = [1, 2, 3, 4, 5];

export default function OfferRideScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addRide } = useRides();
  const { userName, addPoints, updateStats } = useUser();
  const scrollRef = useRef<ScrollView>(null);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("Today");
  const [time, setTime] = useState("10:00 AM");
  const [seats, setSeats] = useState(2);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [fromError, setFromError] = useState("");
  const [toError, setToError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    let hasError = false;
    if (!from.trim()) {
      setFromError("Please enter your starting location");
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
      type: "offer",
      authorName: userName,
      from: from.trim(),
      to: to.trim(),
      date,
      time,
      seats,
      note: note.trim() || undefined,
    });

    // Award points for offering a ride
    await addPoints(5, "Offered a ride to the community");
    await updateStats({ ridesOffered: 1 });

    setIsSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <SuccessView
        onHome={() => router.replace("/(tabs)")}
        onFeed={() => router.replace("/(tabs)/feed")}
        colors={colors}
        type="offer"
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
          { backgroundColor: colors.primary + "12", borderRadius: colors.radius },
        ]}
      >
        <MaterialCommunityIcons name="car-arrow-right" size={30} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Share your journey
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Tell us where you're heading — a neighbor may need the same ride
          </Text>
        </View>
      </View>

      {/* Starting location */}
      <InputField
        label="Starting Location"
        hint="Where will you be departing from?"
        placeholder="e.g. My home, Maple Street"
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
        label="Your Destination"
        hint="Where are you heading to?"
        placeholder="e.g. Town Center, Riverside Clinic"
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
        <Text style={[styles.label, { color: colors.foreground }]}>When are you going?</Text>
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
              <Text style={[styles.chipText, { color: date === d ? "#fff" : colors.foreground }]}>
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Time */}
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: colors.foreground }]}>Departure time?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeScroll}>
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
              <Text style={[styles.chipText, { color: time === t ? "#fff" : colors.foreground }]}>
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Seats */}
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          How many passengers can you take?
        </Text>
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          Including the space in your car for community members
        </Text>
        <View style={styles.chipRow}>
          {SEAT_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.seatChip,
                {
                  backgroundColor: seats === s ? colors.primary : colors.secondary,
                  borderRadius: colors.radius / 2,
                  borderColor: seats === s ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setSeats(s)}
            >
              <Feather name="users" size={15} color={seats === s ? "#fff" : colors.mutedForeground} />
              <Text style={[styles.seatChipText, { color: seats === s ? "#fff" : colors.foreground }]}>
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Note */}
      <View style={styles.fieldBlock}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          Additional note{" "}
          <Text style={[styles.optional, { color: colors.mutedForeground }]}>(optional)</Text>
        </Text>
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
          placeholder="Anything passengers should know..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Summary */}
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
            Your ride offer
          </Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>From: {from.trim()}</Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>To: {to.trim()}</Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>{date} at {time}</Text>
          <Text style={[styles.summaryLine, { color: colors.foreground }]}>
            {seats} {seats === 1 ? "seat" : "seats"} available
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.submitBtn,
          {
            backgroundColor: isSubmitting ? colors.muted : colors.primary,
            borderRadius: colors.radius,
          },
        ]}
        onPress={handleSubmit}
        disabled={isSubmitting}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="car-arrow-right" size={22} color="#fff" />
        <Text style={styles.submitBtnText}>Post My Ride Offer</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InputField({ label, hint, placeholder, value, onChangeText, error, icon, iconColor, colors, returnKeyType }: any) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      {hint && <Text style={[styles.hint, { color: colors.mutedForeground }]}>{hint}</Text>}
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
        <MaterialCommunityIcons name={icon} size={22} color={iconColor} style={styles.inputIcon} />
        <TextInput
          style={[styles.inputField, { color: colors.foreground }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          returnKeyType={returnKeyType}
        />
        {value.trim().length > 0 && (
          <Feather name="check-circle" size={18} color={colors.success} style={{ marginRight: 12 }} />
        )}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={14} color={colors.destructive} />
          <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

function SuccessView({ onHome, onFeed, colors, type }: any) {
  const insets = useSafeAreaInsets();
  const isRequest = type === "request";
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
          { backgroundColor: isRequest ? colors.accent + "15" : colors.primary + "15" },
        ]}
      >
        <MaterialCommunityIcons
          name={isRequest ? "hand-wave" : "car-arrow-right"}
          size={64}
          color={isRequest ? colors.accent : colors.primary}
        />
      </View>
      <Text style={[styles.successTitle, { color: colors.foreground }]}>
        {isRequest ? "Ride Requested!" : "Ride Posted!"}
      </Text>
      <Text style={[styles.successMsg, { color: colors.mutedForeground }]}>
        {isRequest
          ? "Your neighbors have been notified. Someone nearby will reach out soon."
          : "Your ride is now visible to the community. Thank you for helping!"}
      </Text>
      <TouchableOpacity
        style={[
          styles.successPrimaryBtn,
          {
            backgroundColor: isRequest ? colors.accent : colors.primary,
            borderRadius: colors.radius,
          },
        ]}
        onPress={onFeed}
      >
        <Feather name="list" size={20} color="#fff" />
        <Text style={styles.successPrimaryBtnText}>View Community Feed</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.successSecondaryBtn} onPress={onHome}>
        <Text style={[styles.successSecondaryText, { color: colors.primary }]}>Back to Home</Text>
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
  hint: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 10, marginTop: -2 },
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
  seatChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1.5,
    minWidth: 60,
    justifyContent: "center",
    borderRadius: 999,
  },
  seatChipText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  timeScroll: { marginTop: 2 },
  textArea: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 14,
    borderWidth: 1.5,
    minHeight: 80,
    textAlignVertical: "top",
  },
  summary: { padding: 16, marginBottom: 20, borderWidth: 1, gap: 4 },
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
  successContainer: { flex: 1, alignItems: "center", paddingHorizontal: 28 },
  successIconWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  successTitle: { fontSize: 30, fontFamily: "Inter_700Bold", marginBottom: 14, textAlign: "center" },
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
