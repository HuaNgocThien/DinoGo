import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { setStatusBarStyle } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";
import { SplashScreen } from "../components";
import { colors } from "../constants/theme";
import { useAuthStore } from "../stores/useAuthStore";
import { useBookingDraftStore } from "../stores/useBookingDraftStore";
import { getUserProfile, signOutUser } from "../services/authService";
import { auth } from "../services/firebase";
import { UserRole } from "../types";

const MIN_SPLASH_DURATION_MS = 1200;

// TODO (Before release / Phase 6): Set to false to restore persisted sessions and Guest-first Home.
const DEV_START_AT_LOGIN = __DEV__;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function RootLayout() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const setUser = useAuthStore((s) => s.setUser);
  const setInitialized = useAuthStore((s) => s.setInitialized);
  const [isMinSplashDone, setIsMinSplashDone] = useState(false);
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  const previousUidRef = useRef<string | null>(null);
  const previousRoleRef = useRef<UserRole | null>(null);
  const hasRedirectedToDevLoginRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMinSplashDone(true);
    }, MIN_SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | null = null;

    const bootstrapAuth = async () => {
      if (DEV_START_AT_LOGIN) {
        try {
          await signOutUser();
        } catch (error) {
          console.error("Failed to clear dev session on startup:", error);
        }
      }

      if (!isMounted) {
        return;
      }

      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        try {
          if (firebaseUser) {
            const userProfile = await getUserProfile(firebaseUser.uid);
            const nextUid = userProfile?.uid ?? null;

            if (
              previousUidRef.current !== null &&
              previousUidRef.current !== nextUid
            ) {
              queryClient.clear();
            }

            if (userProfile?.role === "admin") {
              useBookingDraftStore.getState().clearDraft();
            }

            previousUidRef.current = nextUid;
            setUser(userProfile);
          } else {
            if (previousUidRef.current !== null) {
              queryClient.clear();
            }
            previousUidRef.current = null;
            setUser(null);
          }
        } catch (error) {
          console.error("Failed to restore auth session:", error);
          if (previousUidRef.current !== null) {
            queryClient.clear();
          }
          previousUidRef.current = null;
          setUser(null);
        } finally {
          setInitialized(true);
        }
      });
    };

    void bootstrapAuth();

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [setUser, setInitialized]);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (
      DEV_START_AT_LOGIN &&
      user === null &&
      !hasRedirectedToDevLoginRef.current
    ) {
      hasRedirectedToDevLoginRef.current = true;
      router.replace("/(auth)/login");
      return;
    }

    const currentRole = user?.role ?? null;
    const transitionedGuestToUser =
      previousRoleRef.current === null && currentRole === "user";

    previousRoleRef.current = currentRole;

    if (transitionedGuestToUser && useBookingDraftStore.getState().carId) {
      router.push("/(user)/booking/select-date");
    }
  }, [user, isInitialized, router]);

  const handleSplashFinish = useCallback(() => {
    setIsSplashVisible(false);
  }, []);

  const isAppReady = isInitialized && isMinSplashDone;

  useEffect(() => {
    if (isSplashVisible && !isAppReady) {
      setStatusBarStyle("light");
    } else {
      setStatusBarStyle("dark");
    }
  }, [isSplashVisible, isAppReady, isInitialized]);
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
