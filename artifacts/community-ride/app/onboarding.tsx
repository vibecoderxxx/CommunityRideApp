import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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

import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const FEATURES = [
  { icon: "hand-heart",     label: "Ask for a ride when you need one" },
  { icon: "car-arrow-right",label: "Offer rides when you're heading out" },
  { icon: "account-group",  label: "Stay connected with your neighbors" },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setUserName } = useUser();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const canContinue = name.trim().length >= 2;

  const handleContinue = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter at least 2 characters");
      return;
    }
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await setUserName(trimmed);
    router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.card }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Green hero ── */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: colors.primary,
              paddingTop: insets.top + (Platform.OS === "web" ? 67 : 32),
            },
          ]}
        >
          {/* Icon ring */}
          <View style={styles.heroIconWrap}>
            <MaterialCommunityIcons name="car-multiple" size={52} color={colors.primary} />
          </View>

          <Text style={styles.heroTitle}>Community{"\n"}Ride</Text>
          <Text style={styles.heroSub}>
            Neighbors helping neighbors get{"\n"}where they need to go
          </Text>

          {/* Curved bottom */}
          <View
            style={[styles.heroCurve, { backgroundColor: colors.card }]}
          />
        </View>

        {/* ── White bottom ── */}
        <View
          style={[
            styles.bottom,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 32),
            },
          ]}
        >
          {/* Feature list */}
          <View style={styles.features}>
            {FEATURES.map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <View
                  style={[
                    styles.featureIcon,
                    { backgroundColor: colors.primary + "18" },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={f.icon as any}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text style={[styles.featureText, { color: colors.foreground }]}>
                  {f.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Name input */}
          <Text style={[styles.inputLabel, { color: colors.foreground }]}>
            What should we call you?
          </Text>
          <Text style={[styles.inputHint, { color: colors.mutedForeground }]}>
            Your first name — visible to your neighbors
          </Text>

          <View
            style={[
              styles.inputWrap,
              {
                borderColor: error
                  ? colors.destructive
                  : canContinue
                  ? colors.primary
                  : colors.border,
                backgroundColor: colors.background,
              },
            ]}
          >
            <Feather
              name="user"
              size={20}
              color={canContinue ? colors.primary : colors.mutedForeground}
              style={{ marginRight: 12 }}
            />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError("");
              }}
              placeholder="e.g. Martha, Bob, Helen..."
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
            {canContinue && (
              <Feather name="check-circle" size={18} color={colors.success} />
            )}
          </View>

          {error ? (
            <View style={styles.errorRow}>
              <Feather name="alert-circle" size={13} color={colors.destructive} />
              <Text style={[styles.errorText, { color: colors.destructive }]}>
                {error}
              </Text>
            </View>
          ) : null}

          {/* CTA */}
          <TouchableOpacity
            style={[
              styles.cta,
              {
                backgroundColor: canContinue ? colors.primary : colors.muted,
              },
            ]}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.ctaText,
                {
                  color: canContinue
                    ? colors.primaryForeground
                    : colors.mutedForeground,
                },
              ]}
            >
              Join the Community
            </Text>
            <Feather
              name="arrow-right"
              size={20}
              color={canContinue ? colors.primaryForeground : colors.mutedForeground}
            />
          </TouchableOpacity>

          <Text style={[styles.legal, { color: colors.mutedForeground }]}>
            Free · No account needed · Local only
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 56,
  },
  heroIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  heroTitle: {
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 48,
    letterSpacing: -1,
    marginBottom: 12,
  },
  heroSub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.82)",
    textAlign: "center",
    lineHeight: 22,
  },
  heroCurve: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 32,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  bottom: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  features: {
    gap: 14,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 21,
  },
  divider: {
    height: 1,
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  inputHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_500Medium",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 999,
    paddingVertical: 18,
    marginTop: 20,
    marginBottom: 16,
  },
  ctaText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.2,
  },
  legal: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
