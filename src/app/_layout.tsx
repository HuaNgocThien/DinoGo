import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";
import { SplashScreen } from "../components";
import { colors } from "../constants/theme";
import { useAuthStore } from "../stores/useAuthStore";
import { getUserProfile } from "../services/authService";
import { auth } from "../services/firebase";

const MIN_SPLASH_DURATION_MS = 1200;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function RootLayout() {
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const setUser = useAuthStore((s) => s.setUser);
  const setInitialized = useAuthStore((s) => s.setInitialized);
  const [isMinSplashDone, setIsMinSplashDone] = useState(false);
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMinSplashDone(true);
    }, MIN_SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userProfile = await getUserProfile(firebaseUser.uid);
          setUser(userProfile);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Failed to restore auth session:", error);
        setUser(null);
      } finally {
        setInitialized(true);
      }
    });

    return () => unsubscribe();
  }, [setUser, setInitialized]);

  const handleSplashFinish = useCallback(() => {
    setIsSplashVisible(false);
  }, []);

  const isAppReady = isInitialized && isMinSplashDone;
  const isAuthenticated = user !== null;
  const isAdmin = user?.role === "admin";
  const canAccessUserArea = !isAdmin; // Guest (null) and User ('user')

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        {isInitialized && (
          <QueryClientProvider client={queryClient}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Protected guard={canAccessUserArea}>
                <Stack.Screen name="(user)" />
              </Stack.Protected>

              <Stack.Protected guard={!isAuthenticated}>
                <Stack.Screen name="(auth)" />
              </Stack.Protected>

              <Stack.Protected guard={isAdmin}>
                <Stack.Screen name="(admin)" />
              </Stack.Protected>
            </Stack>
          </QueryClientProvider>
        )}

        {isSplashVisible && (
          <SplashScreen isReady={isAppReady} onFinish={handleSplashFinish} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
});
