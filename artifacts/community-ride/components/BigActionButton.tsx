import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";

interface BigActionButtonProps {
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  onPress: () => void;
  variant?: "primary" | "accent";
}

export default function BigActionButton({
  label,
  sublabel,
  icon,
  onPress,
  variant = "primary",
}: BigActionButtonProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    scale.value = withSpring(0.96, { damping: 20 }, () => {
      scale.value = withSpring(1, { damping: 20 });
    });
    onPress();
  };

  const bgColor = variant === "primary" ? colors.primary : colors.accent;

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: bgColor, borderRadius: colors.radius }]}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        {/* Icon circle */}
        <View style={styles.iconWrap}>{icon}</View>

        {/* Text */}
        <View style={styles.textWrap}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.sublabel}>{sublabel}</Text>
        </View>

        {/* Arrow chip */}
        <View style={styles.arrow}>
          <Text style={styles.arrowText}>›</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textWrap: { flex: 1 },
  label: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  sublabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.78)",
  },
  arrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  arrowText: {
    fontSize: 20,
    color: "#fff",
    lineHeight: 24,
  },
});
