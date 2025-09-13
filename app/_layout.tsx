import SafeScreen from "@/components/SafeScreen";
import { useAuthStore } from "@/store/authStore";
import { SplashScreen, Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useFonts } from "expo-font";

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments() as string[];
  const { user, checkAuth, token } = useAuthStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Mark as ready after first render to ensure Root Layout is mounted
    setReady(true);
  }, []);

  // run auth check once
  useEffect(() => {
    checkAuth();
  }, []);

  // redirect logic
  useEffect(() => {
    if (!ready) return; // ✅ wait until navigation is ready
    if (segments.length === 0) return; // ✅ wait until segments are available

    const inAuthGroup = segments[0] === "(auth)";
    const isSignedIn = Boolean(user && token);

    if (!inAuthGroup && !isSignedIn) {
      router.replace("/(auth)/login");
    } else if (inAuthGroup && isSignedIn) {
      router.replace("/(tabs)");
    }
  }, [user, token, segments, ready]);

  SplashScreen.preventAutoHideAsync();

  const [fontsLoaded] = useFonts({
    "JetBrainsMono-Medium": require("../assets/fonts/JetBrainsMono-Medium.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  return (
    <SafeAreaProvider>
      <SafeScreen>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
        <StatusBar style="dark" />

        {/* Loader overlay while navigation is not ready */}
        {!ready && (
          <View style={styles.loader}>
            <ActivityIndicator size="large" />
          </View>
        )}
      </SafeScreen>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },
});
