import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { useUser } from "@/context/UserContext";

export default function IndexRedirect() {
  const { isOnboarded, isLoading } = useUser();
  // Safety timeout — if context loading takes > 3s, proceed anyway
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 3000);
    return () => clearTimeout(t);
  }, []);

  if (isLoading && !timedOut) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f4f7f4",
        }}
      >
        <ActivityIndicator size="large" color="#11D430" />
      </View>
    );
  }

  if (isOnboarded) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/onboarding" />;
}
