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

const NOTE_SUGGESTIONS = [
  "Doctor appointment",
  "Grocery shopping",
  "Pharmacy pickup",
  "Bank visit",
  "Hospital visit",
];

export default function RequestRideScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addRide } = useRides();
  const { userName } = useUser();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("Today");
  const [time, setTime] = useState("10:00 AM");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!from.trim()) e.from = "Please enter your pickup location";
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
      type: "request",
      authorName: userName,
      from: from.trim(),
      to: to.trim(),
      date,
      time,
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
            name="check-circle"
            size={72}
            color={colors.primary}
          />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>
          Ride Requested!
        </Text>
        <Text style={[styles.successText, { color: colors.mutedForeground }]}>
          Your neighbors have been notified. Someone nearby will reach out to help you.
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
          { backgroundColor: colors.accent + "15", borderRadius: colors.radius },
        ]}
      >
        <MaterialCommunityIcons
          name="hand-wave"
          size={32}
          color={colors.accent}
        />
        <View style={styles.headerText}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Request a Ride
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
            Tell your neighbors where you need to go
          </Text>
        </View>
      </View>

      <FormField
        label="Pickup Location"
        placeholder="Your address or street name"
        value={from}
        onChange={(v) => {
          setFrom(v);
          if (errors.from) setErrors((e) => ({ ...e, from: "" }));
        }}
        error={errors.from}
        icon="map-marker"
        colors={colors}
      />

      <FormField
        label="Destination"
        placeholder="Where do you need to go?"
        value={to}
        onChange={(v) => {
          setTo(v);
          if (errors.to) setErrors((e) => ({ ...e, to: "" }));
        }}
        error={errors.to}
        icon="map-marker-check"
        colors={colors}
      />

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
        Note{" "}
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
          (optional)
        </Text>
      </Text>
      <Text style={[styles.sublabel, { color: colors.mutedForeground }]}>
        Quick suggestions:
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
        placeholder="Or write your own note..."
        placeholderTextColor={colors.mutedForeground}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity
        style={[
          styles.submitBtn,
          { backgroundColor: colors.accent, borderRadius: colors.radius },
        ]}
        onPress={handleSubmit}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="hand-wave" size={22} color="#fff" />
        <Text style={styles.submitBtnText}>Post My Request</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function FormField({
  label,
  placeholder,
  value,
  onChange,
  error,
  icon,
  colors,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  icon: string;
  colors: any;
}) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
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
          name={icon as any}
          size={22}
          color={colors.mutedForeground}
          style={styles.inputIcon}
        />
        <TextInput
          style={[styles.inputField, { color: colors.foreground }]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="next"
        />
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: colors.destructive }]}>
          {error}
        </Text>
      ) : null}
    </View>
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
  sublabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 8,
    marginTop: -4,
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
