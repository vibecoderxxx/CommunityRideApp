import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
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
  const { userName } = useUser();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("Today");
  const [time, setTime] = useState("10:00 AM");
  const [seats, setSeats] = useState(2);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!from.trim()) e.from = "Please enter your starting location";
    if (!to.trim()) e.to = "Please enter your destination";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    addRide({
      type: "offer",
      authorName: userName,
      from: from.trim(),
      to: to.trim(),
      date,
      time,
      seats,
      note: note.trim() || undefined,
    });
    setSubmitted(true);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (submitted) {
    return (
      <View
        style={[
          styles.successContainer,
          { backgroundColor: colors.background, paddingTop: topPadding + 40 },
        ]}
      >
        <View
          style={[
            styles.successIcon,
            { backgroundColor: colors.primary + "15" },
          ]}
        >
          <MaterialCommunityIcons
            name="car-arrow-right"
            size={72}
            color={colors.primary}
          />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>
          Ride Posted!
        </Text>
        <Text style={[styles.successText, { color: colors.mutedForeground }]}>
          Your neighbors can now see your offered ride. Thank you for helping the community!
        </Text>
        <TouchableOpacity
          style={[
            styles.doneBtn,
            { backgroundColor: colors.primary, borderRadius: colors.radius },
          ]}
          onPress={() => router.back()}
        >
          <Text style={styles.doneBtnText}>Back to Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/feed")}
          style={styles.feedLink}
        >
          <Text style={[styles.feedLinkText, { color: colors.primary }]}>
            View Community Feed
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: Platform.OS === "web" ? topPadding + 20 : 20,
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
        },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.headerCard,
          { backgroundColor: colors.primary + "12", borderRadius: colors.radius },
        ]}
      >
        <MaterialCommunityIcons
          name="car-arrow-right"
          size={32}
          color={colors.primary}
        />
        <View style={styles.headerText}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Offer a Ride
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
            Share your journey and help a neighbor
          </Text>
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          Starting Location
        </Text>
        <View
          style={[
            styles.inputRow,
            {
              backgroundColor: colors.card,
              borderColor: errors.from ? colors.destructive : colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="map-marker"
            size={22}
            color={colors.mutedForeground}
            style={styles.inputIcon}
          />
          <TextInput
            style={[styles.inputField, { color: colors.foreground }]}
            value={from}
            onChangeText={(v) => {
              setFrom(v);
              if (errors.from) setErrors((e) => ({ ...e, from: "" }));
            }}
            placeholder="Your starting address or area"
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="next"
          />
        </View>
        {errors.from ? (
          <Text style={[styles.errorText, { color: colors.destructive }]}>
            {errors.from}
          </Text>
        ) : null}
      </View>

      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          Destination
        </Text>
        <View
          style={[
            styles.inputRow,
            {
              backgroundColor: colors.card,
              borderColor: errors.to ? colors.destructive : colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="map-marker-check"
            size={22}
            color={colors.mutedForeground}
            style={styles.inputIcon}
          />
          <TextInput
            style={[styles.inputField, { color: colors.foreground }]}
            value={to}
            onChangeText={(v) => {
              setTo(v);
              if (errors.to) setErrors((e) => ({ ...e, to: "" }));
            }}
            placeholder="Where are you heading?"
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="next"
          />
        </View>
        {errors.to ? (
          <Text style={[styles.errorText, { color: colors.destructive }]}>
            {errors.to}
          </Text>
        ) : null}
      </View>

      <Text style={[styles.label, { color: colors.foreground }]}>Date</Text>
      <View style={styles.chipRow}>
        {DATE_OPTIONS.map((d) => (
          <TouchableOpacity
            key={d}
            style={[
              styles.chip,
              {
                backgroundColor: date === d ? colors.primary : colors.secondary,
                borderRadius: colors.radius / 2,
              },
            ]}
            onPress={() => setDate(d)}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    date === d ? colors.primaryForeground : colors.foreground,
                },
              ]}
            >
              {d}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: colors.foreground }]}>Time</Text>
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
                marginRight: 8,
              },
            ]}
            onPress={() => setTime(t)}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    time === t ? colors.primaryForeground : colors.foreground,
                },
              ]}
            >
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={[styles.label, { color: colors.foreground }]}>
        Available Seats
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
              },
            ]}
            onPress={() => setSeats(s)}
          >
            <Feather
              name="users"
              size={16}
              color={seats === s ? "#fff" : colors.mutedForeground}
            />
            <Text
              style={[
                styles.seatChipText,
                {
                  color:
                    seats === s ? colors.primaryForeground : colors.foreground,
                },
              ]}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: colors.foreground }]}>
        Note{" "}
        <Text
          style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}
        >
          (optional)
        </Text>
      </Text>
      <TextInput
        style={[
          styles.noteInput,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            color: colors.foreground,
            borderRadius: colors.radius,
          },
        ]}
        value={note}
        onChangeText={setNote}
        placeholder="Any additional info for passengers..."
        placeholderTextColor={colors.mutedForeground}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity
        style={[
          styles.submitBtn,
          { backgroundColor: colors.primary, borderRadius: colors.radius },
        ]}
        onPress={handleSubmit}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="car-arrow-right" size={22} color="#fff" />
        <Text style={styles.submitBtnText}>Post My Ride</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    marginBottom: 24,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  inputIcon: {
    marginRight: 10,
  },
  inputField: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_500Medium",
    paddingVertical: 14,
  },
  errorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  seatChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: 60,
    justifyContent: "center",
  },
  seatChipText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  timeScroll: {
    marginBottom: 20,
  },
  noteInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    padding: 14,
    borderWidth: 1.5,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 24,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 18,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 30,
  },
  successIcon: {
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
  successText: {
    fontSize: 17,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 26,
    marginBottom: 36,
  },
  doneBtn: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 18,
    marginBottom: 14,
  },
  doneBtnText: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  feedLink: {
    paddingVertical: 10,
  },
  feedLinkText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
});
