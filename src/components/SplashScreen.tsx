import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import { colors, radius, spacing } from "../constants/theme";

const LOGO_SOURCE = require("../../assets/logo/1024x1024.png");
export const APP_SLOGAN = "Tự cầm vô lăng, tự viết hành trình";

export interface SplashScreenProps {
  isReady?: boolean;
  onFinish?: () => void;
}

export function SplashScreen({
  isReady = false,
  onFinish,
}: SplashScreenProps) {
  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  const [animValues] = useState(() => ({
    containerOpacity: new Animated.Value(1),
    containerScale: new Animated.Value(1),
    logoOpacity: new Animated.Value(0),
    logoScale: new Animated.Value(0.88),
    textOpacity: new Animated.Value(0),
    textTranslateY: new Animated.Value(12),
  }));
  const hasStartedExit = useRef(false);

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(animValues.logoOpacity, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(animValues.logoScale, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(120),
        Animated.parallel([
          Animated.timing(animValues.textOpacity, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(animValues.textTranslateY, {
            toValue: 0,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);

    entrance.start();

    return () => {
      entrance.stop();
    };
  }, [animValues]);

  useEffect(() => {
    if (!isReady || hasStartedExit.current) {
      return;
    }

    hasStartedExit.current = true;

    const exit = Animated.parallel([
      Animated.timing(animValues.containerOpacity, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(animValues.containerScale, {
        toValue: 1.04,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    exit.start(({ finished }) => {
      if (finished) {
        onFinish?.();
      }
    });

    return () => {
      exit.stop();
    };
  }, [isReady, animValues, onFinish]);

  return (
    <Animated.View
      pointerEvents={isReady ? "none" : "auto"}
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        {
          opacity: animValues.containerOpacity,
          transform: [{ scale: animValues.containerScale }],
        },
      ]}
    >
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        {!isReady && <StatusBar style="light" />}

        <View style={styles.body}>
          <Animated.View
            style={[
              styles.logoWrapper,
              {
                opacity: animValues.logoOpacity,
                transform: [{ scale: animValues.logoScale }],
              },
            ]}
          >
            <Image
              source={LOGO_SOURCE}
              style={styles.logoImage}
              contentFit="cover"
              accessibilityLabel="DinoGo Logo"
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.brandGroup,
              {
                opacity: animValues.textOpacity,
                transform: [{ translateY: animValues.textTranslateY }],
              },
            ]}
          >
            <Text style={styles.brandTitle}>DinoGo</Text>
            <Text style={styles.brandSubtitle}>{APP_SLOGAN}</Text>
          </Animated.View>
        </View>

        <Animated.View
          style={[styles.footer, { opacity: animValues.textOpacity }]}
        >
          <ActivityIndicator
            size="small"
            color="rgba(255, 255, 255, 0.7)"
            style={styles.spinner}
          />
          <Text style={styles.versionText}>
            Phiên bản {appVersion} • Ứng dụng thuê xe tự lái
          </Text>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 999,
    elevation: 999,
    backgroundColor: colors.primary,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
  },
  body: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  logoWrapper: {
    width: 96,
    height: 96,
    borderRadius: radius.logo,
    backgroundColor: colors.white,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  brandGroup: {
    alignItems: "center",
    gap: spacing.sm,
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: "800",
    fontStyle: "italic",
    color: colors.white,
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 16,
    fontWeight: "500",
    fontStyle: "italic",
    color: colors.white,
    opacity: 0.8,
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  spinner: {
    marginBottom: spacing.xs,
  },
  versionText: {
    fontSize: 13,
    fontWeight: "400",
    fontStyle: "italic",
    color: colors.white,
    opacity: 0.6,
  },
});
