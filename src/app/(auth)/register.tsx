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
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { colors, radius, spacing } from "../../constants/theme";
import { RegisterFormValues, registerSchema } from "../../schemas/authSchema";
import { signUp } from "../../services/authService";
import { getAuthErrorMessage } from "../../utils/authErrorMessages";

export default function RegisterScreen() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    if (isSubmitting) return;

    if (!acceptedTerms) {
      setTermsError("Vui lòng đồng ý với Điều khoản & Điều kiện để tiếp tục.");
      return;
    }

    setTermsError(null);
    setServerError(null);
    setIsSubmitting(true);

    try {
      await signUp({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleTerms = () => {
    if (isSubmitting) return;
    setAcceptedTerms((prev) => {
      const next = !prev;
      if (next) setTermsError(null);
      return next;
    });
  };

  const handleShowTerms = () => {
    Alert.alert(
      "Điều khoản & Điều kiện",
      "Khi đăng ký tài khoản DinoGo, bạn đồng ý cung cấp thông tin chính xác và tuân thủ quy định đặt xe, hủy đơn trước 24 giờ và bảo quản xe trong suốt thời gian thuê.",
    );
  };

  const handleGoToLogin = () => {
    router.replace("/(auth)/login");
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
          <View style={styles.headings}>
            <Text style={styles.title}>Tạo tài khoản</Text>
            <Text style={styles.subtitle}>
              Bắt đầu hành trình của bạn bởi chính bạn
            </Text>
          </View>

          {serverError && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          )}

          <View style={styles.formStack}>
            <View style={styles.inputField}>
              <Text style={styles.label}>Họ và tên</Text>
              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      errors.fullName && styles.inputContainerError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="Họ và tên của bạn"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="words"
                      textContentType="name"
                      editable={!isSubmitting}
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
              {errors.fullName?.message && (
                <Text style={styles.fieldError}>{errors.fullName.message}</Text>
              )}
            </View>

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
                      placeholder="Nhập email của bạn"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      editable={!isSubmitting}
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
              <Text style={styles.label}>Số điện thoại</Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      errors.phone && styles.inputContainerError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="Nhập số điện thoại"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="phone-pad"
                      textContentType="telephoneNumber"
                      editable={!isSubmitting}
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
              {errors.phone?.message && (
                <Text style={styles.fieldError}>{errors.phone.message}</Text>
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
                      placeholder="Tối thiểu 6 ký tự"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="newPassword"
                      editable={!isSubmitting}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        if (serverError) setServerError(null);
                        onChange(text);
                      }}
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      disabled={isSubmitting}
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

            <View style={styles.inputField}>
              <Text style={styles.label}>Xác nhận mật khẩu</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputContainer,
                      errors.confirmPassword && styles.inputContainerError,
                    ]}
                  >
                    <TextInput
                      style={styles.input}
                      placeholder="Nhập lại mật khẩu"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="newPassword"
                      editable={!isSubmitting}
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
              {errors.confirmPassword?.message && (
                <Text style={styles.fieldError}>
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>

            <View style={styles.termsBlock}>
              <Pressable
                onPress={handleToggleTerms}
                disabled={isSubmitting}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: acceptedTerms }}
                style={styles.termsRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    acceptedTerms && styles.checkboxChecked,
                    termsError && !acceptedTerms && styles.checkboxError,
                  ]}
                >
                  {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
                </View>

                <Text style={styles.termsText}>
                  Tôi đồng ý với{" "}
                  <Text
                    style={styles.termsLink}
                    onPress={handleShowTerms}
                    suppressHighlighting
                  >
                    Điều khoản & Điều kiện
                  </Text>
                </Text>
              </Pressable>

              {termsError && (
                <Text style={styles.fieldError}>{termsError}</Text>
              )}
            </View>
          </View>

          <View style={styles.ctaStack}>
            <Pressable
              onPress={() => void handleSubmit(onSubmit)()}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.primaryButton,
                isSubmitting && styles.buttonDisabled,
                pressed && !isSubmitting && styles.pressed,
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.primaryButtonText}>Tạo tài khoản</Text>
              )}
            </Pressable>

            <View style={styles.loginPrompt}>
              <Text style={styles.loginPromptText}>Đã có tài khoản?</Text>
              <Pressable
                onPress={handleGoToLogin}
                disabled={isSubmitting}
                hitSlop={8}
              >
                <Text style={styles.loginLinkText}>Đăng nhập</Text>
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
    gap: 28,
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
  formStack: {
    gap: spacing.md,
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
  termsBlock: {
    gap: 6,
    paddingTop: spacing.xs,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkboxError: {
    borderColor: colors.danger,
  },
  checkmark: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 14,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 18,
  },
  termsLink: {
    fontWeight: "600",
    color: colors.primary,
  },
  ctaStack: {
    gap: 20,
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
  loginPrompt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  loginPromptText: {
    fontSize: 14,
    color: "#4B5563",
  },
  loginLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
});
