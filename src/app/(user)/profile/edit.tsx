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
import { Feather } from "@expo/vector-icons";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { colors, radius, spacing } from "../../../constants/theme";
import {
  UpdateProfileFormValues,
  updateProfileSchema,
} from "../../../schemas/authSchema";
import { updateUserProfile } from "../../../services/authService";
import { useAuthStore } from "../../../stores/useAuthStore";
import { getAuthErrorMessage } from "../../../utils/authErrorMessages";

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      phone: user?.phone ?? "",
    },
  });

  const watchedFullName = useWatch({ control, name: "fullName" });

  const onSubmit = async (values: UpdateProfileFormValues) => {
    if (!user || isSubmitting) return;
    setServerError(null);
    setIsSubmitting(true);

    try {
      const updated = await updateUserProfile(user.uid, values);
      setUser({
        ...user,
        fullName: updated.fullName,
        phone: updated.phone,
      });
      Alert.alert("Thành công", "Hồ sơ của bạn đã được cập nhật.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarPress = () => {
    Alert.alert(
      "Ảnh đại diện",
      "Tính năng cập nhật ảnh đại diện sẽ sớm ra mắt.",
    );
  };

  const isSaveDisabled = !isDirty || isSubmitting;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="dark" />

      <View style={styles.headerBar}>
        <Pressable
          onPress={() => router.back()}
          disabled={isSubmitting}
          hitSlop={8}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityLabel="Quay lại"
        >
          <Feather name="arrow-left" size={24} color="#111827" />
        </Pressable>

        <Text style={styles.headerTitle}>Chỉnh sửa hồ sơ</Text>

        <View style={styles.headerRightSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.bodyContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarGroup}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarInitials}>
                {getInitials(watchedFullName || user?.fullName || "")}
              </Text>
            </View>

            <Pressable
              onPress={handleAvatarPress}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.cameraOverlay,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Đổi ảnh đại diện"
            >
              <Feather name="camera" size={16} color={colors.white} />
            </Pressable>
          </View>

          {serverError && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          )}

          <View style={styles.formFields}>
            <View style={styles.inputField}>
              <Text style={styles.label}>Họ và tên</Text>
              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputBox,
                      errors.fullName && styles.inputBoxError,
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
              <Text style={styles.label}>Số điện thoại</Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={[
                      styles.inputBox,
                      errors.phone && styles.inputBoxError,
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
              <Text style={styles.label}>Email</Text>
              <View style={styles.readOnlyBox}>
                <Text style={styles.readOnlyText} numberOfLines={1}>
                  {user?.email ?? ""}
                </Text>
                <Feather name="lock" size={16} color="#9CA3AF" />
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footerSave}>
          <Pressable
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isSaveDisabled}
            style={({ pressed }) => [
              styles.saveButton,
              isSaveDisabled && styles.saveButtonDisabled,
              pressed && !isSaveDisabled && styles.pressed,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>Lưu thay đổi</Text>
            )}
          </Pressable>
        </View>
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
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: colors.white,
  },
  backButton: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  headerRightSpacer: {
    width: 24,
    height: 24,
  },
  bodyContent: {
    flexGrow: 1,
    alignItems: "center",
    padding: spacing.lg,
    gap: spacing.xl,
  },
  avatarGroup: {
    width: 96,
    height: 96,
    position: "relative",
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.white,
  },
  cameraOverlay: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBanner: {
    width: "100%",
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
  formFields: {
    width: "100%",
    gap: 20,
  },
  inputField: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 50,
  },
  inputBoxError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    paddingVertical: 0,
  },
  readOnlyBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 50,
    gap: 12,
  },
  readOnlyText: {
    flex: 1,
    fontSize: 15,
    color: "#9CA3AF",
  },
  fieldError: {
    fontSize: 12,
    color: colors.danger,
  },
  footerSave: {
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  saveButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
