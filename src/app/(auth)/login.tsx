import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { colors, radius, spacing } from "../../constants/theme";
import { getDemoCredentials } from "../../constants/demoAccounts";
import { LoginFormValues, loginSchema } from "../../schemas/authSchema";
import { signIn } from "../../services/authService";
import { UserRole } from "../../types";
import { getAuthErrorMessage } from "../../utils/authErrorMessages";

const LOGO_SOURCE = require("../../../assets/logo/1024x1024.png");

type PendingAction = "submit" | "demo-user" | "demo-admin" | null;

export default function LoginScreen() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const isBusy = pendingAction !== null;

  const onSubmit = async (values: LoginFormValues) => {
    if (isBusy) return;
    setServerError(null);
    setPendingAction("submit");

    try {
      await signIn(values);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setPendingAction(null);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    if (isBusy) return;
    setServerError(null);

    const credentials = getDemoCredentials(role);
    if (!credentials) {
      setServerError(
        role === "admin"
          ? "Chưa cấu hình tài khoản Demo Admin trong tệp .env (EXPO_PUBLIC_DEMO_ADMIN_*)."
          : "Chưa cấu hình tài khoản Demo User trong tệp .env (EXPO_PUBLIC_DEMO_USER_*).",
      );
      return;
    }

    setPendingAction(role === "admin" ? "demo-admin" : "demo-user");

    try {
      await signIn(credentials);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setPendingAction(null);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      "Quên mật khẩu",
      "Vui lòng liên hệ quản trị viên DinoGo hoặc tạo tài khoản mới để tiếp tục trải nghiệm.",
    );
  };

  const handleContinueAsGuest = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(user)/(tabs)");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <View style={styles.headerLogo}>
              <View style={styles.miniLogoWrapper}>
                <Image
                  source={LOGO_SOURCE}
                  style={styles.miniLogoImage}
                  contentFit="cover"
                  accessibilityLabel="DinoGo Logo"
                />
              </View>
              <Text style={styles.brandName}>DinoGo</Text>
            </View>

            <Pressable
              onPress={handleContinueAsGuest}
              disabled={isBusy}
              hitSlop={8}
              style={({ pressed }) => [
                styles.guestButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.guestButtonText}>Xem xe trước</Text>
            </Pressable>
          </View>

          <View style={styles.headings}>
            <Text style={styles.title}>Chào mừng trở lại</Text>
            <Text style={styles.subtitle}>
              Đăng nhập để tiếp tục hành trình của bạn
            </Text>
          </View>

          {serverError && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          )}

          <View style={styles.form}>
            <View style={styles.inputField}>
              <Text style={styles.label}>Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      errors.email && styles.inputContainerError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="info@example.com"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      editable={!isBusy}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        if (serverError) setServerError(null);
                        onChange(text);
                      }}
                    />
                  </View>
                )}
              />
              {errors.email?.message && (
                <Text style={styles.fieldError}>{errors.email.message}</Text>
              )}
            </View>

            <View style={styles.inputField}>
              <Text style={styles.label}>Mật khẩu</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      errors.password && styles.inputContainerError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••••••"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="password"
                      editable={!isBusy}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        if (serverError) setServerError(null);
                        onChange(text);
                      }}
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      disabled={isBusy}
                      hitSlop={8}
                    >
                      <Text style={styles.togglePasswordText}>
                        {showPassword ? "Ẩn" : "Hiện"}
                      </Text>
                    </Pressable>
                  </View>
                )}
              />
              {errors.password?.message && (
                <Text style={styles.fieldError}>{errors.password.message}</Text>
              )}
            </View>

            <View style={styles.forgotRow}>
              <Pressable
                onPress={handleForgotPassword}
                disabled={isBusy}
                hitSlop={8}
              >
                <Text style={styles.forgotText}>Quên mật khẩu?</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.ctaStack}>
            <Pressable
              onPress={() => void handleSubmit(onSubmit)()}
              disabled={isBusy}
              style={({ pressed }) => [
                styles.primaryButton,
                isBusy && styles.buttonDisabled,
                pressed && !isBusy && styles.pressed,
              ]}
            >
              {pendingAction === "submit" ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryButtonText}>Đăng nhập</Text>
              )}
            </Pressable>

            <View style={styles.signupPrompt}>
              <Text style={styles.signupPromptText}>Chưa có tài khoản?</Text>
              <Pressable
                onPress={() => router.replace("/(auth)/register")}
                disabled={isBusy}
                hitSlop={8}
              >
                <Text style={styles.signupLinkText}>Đăng ký ngay</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.demoSection}>
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Trải nghiệm nhanh 1 chạm</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.demoButtonsRow}>
              <Pressable
                onPress={() => handleDemoLogin("user")}
                disabled={isBusy}
                style={({ pressed }) => [
                  styles.demoButton,
                  isBusy && styles.buttonDisabled,
                  pressed && !isBusy && styles.pressed,
                ]}
              >
                {pendingAction === "demo-user" ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Text style={styles.demoButtonText}>Demo User</Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => handleDemoLogin("admin")}
                disabled={isBusy}
                style={({ pressed }) => [
                  styles.demoButton,
                  styles.demoAdminButton,
                  isBusy && styles.buttonDisabled,
                  pressed && !isBusy && styles.pressed,
                ]}
              >
                {pendingAction === "demo-admin" ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <Text
                    style={[styles.demoButtonText, styles.demoAdminButtonText]}
                  >
                    Demo Admin
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLogo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  miniLogoWrapper: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.primary,
    overflow: "hidden",
  },
  miniLogoImage: {
    width: "100%",
    height: "100%",
  },
  brandName: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.primary,
  },
  guestButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
  },
  guestButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4B5563",
  },
  headings: {
    gap: spacing.sm,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "400",
    color: "#4B5563",
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  errorBannerText: {
    fontSize: 13,
    color: colors.danger,
    lineHeight: 18,
  },
  form: {
    gap: 20,
  },
  inputField: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    gap: 12,
  },
  inputContainerError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    paddingVertical: 0,
  },
  togglePasswordText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  fieldError: {
    fontSize: 12,
    color: colors.danger,
  },
  forgotRow: {
    alignItems: "flex-end",
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  ctaStack: {
    gap: 20,
    paddingTop: spacing.xs,
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
  signupPrompt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  signupPromptText: {
    fontSize: 14,
    color: "#4B5563",
  },
  signupLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  demoSection: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#6B7280",
  },
  demoButtonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  demoButton: {
    flex: 1,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },
  demoButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  demoAdminButton: {
    borderColor: "#99F6E4",
    backgroundColor: "#F0FDFA",
  },
  demoAdminButtonText: {
    color: colors.accent,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
});
