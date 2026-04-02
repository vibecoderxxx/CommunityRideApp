import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ChatProvider } from "@/context/ChatContext";
import { CommunityProvider } from "@/context/CommunityContext";
import { RideProvider } from "@/context/RideContext";
import { UserProvider } from "@/context/UserContext";

// Wrap in try-catch — in some environments this call can throw
try {
  SplashScreen.preventAutoHideAsync();
} catch (_) {}

const queryClient = new QueryClient();

function RootStack() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="index"      options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)"     options={{ headerShown: false }} />
      <Stack.Screen
        name="request"
        options={{
          title: "Request a Ride",
          headerStyle:      { backgroundColor: "#f4f7f4" },
          headerTintColor:  "#2d7a4f",
          headerTitleStyle: { fontFamily: "Inter_700Bold", fontSize: 18 },
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="offer"
        options={{
          title: "Offer a Ride",
          headerStyle:      { backgroundColor: "#f4f7f4" },
          headerTintColor:  "#2d7a4f",
          headerTitleStyle: { fontFamily: "Inter_700Bold", fontSize: 18 },
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="trip"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="chat"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      try {
        SplashScreen.hideAsync();
      } catch (_) {}
    }
  }, [fontsLoaded, fontError]);

  // Show a plain spinner while fonts load — never return null so Expo
  // Router always has a mounted root and never times out.
  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f4f7f4" }}>
        <ActivityIndicator size="large" color="#2d7a4f" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <UserProvider>
                <RideProvider>
                  <ChatProvider>
                    <CommunityProvider>
                      <RootStack />
                    </CommunityProvider>
                  </ChatProvider>
                </RideProvider>
              </UserProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
