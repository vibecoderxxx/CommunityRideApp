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

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setUserName } = useUser();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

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
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 40),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: colors.primary + "20" },
          ]}
        >
          <MaterialCommunityIcons
            name="car-multiple"
            size={56}
            color={colors.primary}
          />
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>
          Community Ride
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Neighbors helping neighbors get where they need to go
        </Text>

        <View style={styles.features}>
          {[
            {
              icon: "hand-heart",
              label: "Ask for a ride when you need one",
            },
            {
              icon: "car-arrow-right",
              label: "Offer a ride when you're heading out",
            },
            {
              icon: "account-group",
              label: "Stay connected with your community",
            },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View
                style={[
                  styles.featureIcon,
                  { backgroundColor: colors.primary + "15" },
                ]}
              >
                <MaterialCommunityIcons
                  name={f.icon as any}
                  size={24}
                  color={colors.primary}
                />
              </View>
              <Text
                style={[styles.featureText, { color: colors.foreground }]}
              >
                {f.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.inputSection}>
          <Text style={[styles.inputLabel, { color: colors.foreground }]}>
            What is your name?
          </Text>
          <Text style={[styles.inputHint, { color: colors.mutedForeground }]}>
            This helps your neighbors know who you are
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: error ? colors.destructive : colors.border,
                color: colors.foreground,
                borderRadius: colors.radius,
              },
            ]}
            value={name}
            onChangeText={(t) => {
              setName(t);
              setError("");
            }}
            placeholder="Your first name"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={handleContinue}
            autoFocus={false}
          />
          {error ? (
            <Text style={[styles.error, { color: colors.destructive }]}>
              {error}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity
          style={[
            styles.continueBtn,
            {
              backgroundColor: name.trim().length >= 2
                ? colors.primary
                : colors.muted,
              borderRadius: colors.radius,
            },
          ]}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.continueBtnText,
              {
                color: name.trim().length >= 2
                  ? "#fff"
                  : colors.mutedForeground,
              },
            ]}
          >
            Join the Community
          </Text>
          <Feather
            name="arrow-right"
            size={22}
            color={name.trim().length >= 2 ? "#fff" : colors.mutedForeground}
          />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 34,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 17,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 26,
    marginBottom: 36,
    paddingHorizontal: 10,
  },
  features: {
    width: "100%",
    gap: 14,
    marginBottom: 36,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  inputSection: {
    width: "100%",
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    marginBottom: 6,
  },
  inputHint: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 14,
  },
  input: {
    fontSize: 18,
    fontFamily: "Inter_500Medium",
    padding: 18,
    borderWidth: 2,
  },
  error: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  continueBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  continueBtnText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
});
