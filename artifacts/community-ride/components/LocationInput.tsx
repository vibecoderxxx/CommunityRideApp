import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

// ── Static suggestion pool ────────────────────────────────────────────────────
const PLACE_SUGGESTIONS = [
  // Streets & residential
  "Oak Street", "Maple Avenue", "High Street", "Church Lane", "Mill Road",
  "Green Lane", "Station Road", "Park Avenue", "Rose Hill", "Birch Close",
  "Valley View", "Hillside Drive", "Elm Court", "Riverside Way", "Cedar Grove",

  // Shops & markets
  "Central Market", "Town Market", "Farmers Market", "Community Store",
  "Corner Shop", "Village Stores", "Co-op Supermarket", "Tesco Express",

  // Health
  "City Hospital", "General Hospital", "Community Clinic", "Health Centre",
  "GP Surgery", "Dental Practice", "Pharmacy", "Physiotherapy Centre",

  // Community & civic
  "Community Centre", "Village Hall", "Town Hall", "Library", "Post Office",
  "Citizens Advice", "Council Offices", "Social Club",

  // Faith & leisure
  "St Mary's Church", "Parish Church", "Community Church", "Mosque",
  "Recreation Ground", "Sports Centre", "Swimming Pool", "Park",

  // Transport
  "Train Station", "Bus Station", "Bus Stop", "Town Centre",

  // Education
  "Primary School", "Secondary School", "College", "University",

  // Services
  "Bank", "Building Society", "Barbers", "Hair Salon", "Laundrette",
  "Garden Centre", "Home & Garden", "Vet Clinic",
];

// ── Component ─────────────────────────────────────────────────────────────────
interface LocationInputProps {
  label: string;
  hint?: string;
  placeholder?: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  iconColor?: string;
  isPickup?: boolean;
}

export default function LocationInput({
  label,
  hint,
  placeholder = "Enter location…",
  value,
  onChangeText,
  error,
  iconColor,
  isPickup = false,
}: LocationInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const inputRef = useRef<TextInput>(null);

  const activeIconColor = iconColor ?? colors.primary;

  // Update suggestions whenever value changes
  useEffect(() => {
    const q = value.trim().toLowerCase();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const matches = PLACE_SUGGESTIONS.filter((p) =>
      p.toLowerCase().includes(q)
    ).slice(0, 5);
    setSuggestions(matches);
  }, [value]);

  const handleGps = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Location permission is required to use GPS. Please enable it in your settings.");
        setGpsLoading(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const geo = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      if (geo.length > 0) {
        const g = geo[0];
        const parts = [
          g.name,
          g.street,
          g.city || g.subregion,
        ].filter(Boolean);
        const addr = parts.join(", ");
        onChangeText(addr || "Current Location");
      } else {
        onChangeText("Current Location");
      }
    } catch (e) {
      alert("Could not get your location. Please try again.");
    }
    setSuggestions([]);
    setGpsLoading(false);
    inputRef.current?.blur();
  };

  const handleSelect = (place: string) => {
    onChangeText(place);
    setSuggestions([]);
    inputRef.current?.blur();
  };

  const showDropdown = focused && suggestions.length > 0;

  return (
    <View style={styles.wrap}>
      {/* Label */}
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      {hint ? (
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          {hint}
        </Text>
      ) : null}

      {/* Input row */}
      <View
        style={[
          styles.row,
          {
            backgroundColor: colors.card,
            borderColor: error
              ? colors.destructive
              : focused
              ? activeIconColor
              : colors.border,
            borderRadius: colors.radius,
            borderWidth: focused ? 2 : 1.5,
          },
        ]}
      >
        {/* Location pin icon */}
        <MaterialCommunityIcons
          name={isPickup ? "map-marker" : "map-marker-check"}
          size={22}
          color={activeIconColor}
          style={styles.leftIcon}
        />

        {/* Text input */}
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: colors.foreground }]}
          value={value}
          onChangeText={(v) => {
            onChangeText(v);
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="done"
          onFocus={() => setFocused(true)}
          onBlur={() => {
            // Small delay so tap on suggestion fires first
            setTimeout(() => {
              setFocused(false);
              setSuggestions([]);
            }, 180);
          }}
          autoCorrect={false}
          autoCapitalize="words"
        />

        {/* Confirm tick */}
        {value.trim().length > 0 && !focused && (
          <Feather
            name="check-circle"
            size={18}
            color={colors.success}
            style={styles.rightIcon}
          />
        )}

        {/* GPS button */}
        <TouchableOpacity
          onPress={handleGps}
          disabled={gpsLoading}
          style={[
            styles.gpsBtn,
            { backgroundColor: activeIconColor + "15" },
          ]}
          activeOpacity={0.75}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
        >
          {gpsLoading ? (
            <ActivityIndicator size="small" color={activeIconColor} />
          ) : (
            <MaterialCommunityIcons
              name="crosshairs-gps"
              size={20}
              color={activeIconColor}
            />
          )}
        </TouchableOpacity>
      </View>

      {/* Error */}
      {error ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={14} color={colors.destructive} />
          <Text style={[styles.errorText, { color: colors.destructive }]}>
            {error}
          </Text>
        </View>
      ) : null}

      {/* Suggestions dropdown */}
      {showDropdown && (
        <View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
              shadowColor: "#000",
            },
          ]}
        >
          {suggestions.map((s, i) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.suggRow,
                i < suggestions.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
              onPress={() => handleSelect(s)}
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.suggIcon,
                  { backgroundColor: activeIconColor + "18" },
                ]}
              >
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={16}
                  color={activeIconColor}
                />
              </View>
              <Text
                style={[styles.suggText, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {s}
              </Text>
              <Feather
                name="arrow-up-left"
                size={14}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          ))}

          {/* "Use GPS" shortcut at bottom of dropdown */}
          <TouchableOpacity
            style={[
              styles.suggRow,
              styles.gpsRow,
              { borderTopWidth: 1, borderTopColor: colors.border },
            ]}
            onPress={handleGps}
            activeOpacity={0.75}
          >
            <View
              style={[styles.suggIcon, { backgroundColor: "#e8672a18" }]}
            >
              <MaterialCommunityIcons
                name="crosshairs-gps"
                size={16}
                color="#e8672a"
              />
            </View>
            <Text style={[styles.suggText, { color: "#e8672a" }]}>
              Use my current location
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 22, zIndex: 10 },

  label: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 6 },
  hint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
    marginTop: -2,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  leftIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_500Medium",
    paddingVertical: 14,
  },
  rightIcon: { marginRight: 10 },

  gpsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },

  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },

  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    borderWidth: 1.5,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 100,
  },
  suggRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  gpsRow: {},
  suggIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  suggText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
