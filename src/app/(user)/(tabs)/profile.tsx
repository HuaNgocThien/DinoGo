import { ComponentProps, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { ConfirmDialog } from "../../../components";
import { colors, radius, spacing } from "../../../constants/theme";
import { signOutUser } from "../../../services/authService";
import { useAuthStore } from "../../../stores/useAuthStore";
import { getAuthErrorMessage } from "../../../utils/authErrorMessages";

type FeatherIconName = ComponentProps<typeof Feather>["name"];

interface MenuItemProps {
  icon: FeatherIconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  loading?: boolean;
  disabled?: boolean;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function MenuRow({
  icon,
  label,
  onPress,
  danger = false,
  loading = false,
  disabled = false,
}: MenuItemProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.menuRow,
        pressed && !disabled && styles.menuRowPressed,
      ]}
    >
      <View style={styles.menuLeft}>
        <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
          <Feather
            name={icon}
            size={18}
            color={danger ? "#EF4444" : colors.primary}
          />
        </View>
        <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>
          {label}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color="#EF4444" />
      ) : !danger ? (
        <Feather name="chevron-right" size={16} color="#9CA3AF" />
      ) : null}
    </Pressable>
  );
}

export default function UserProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleComingSoon = (featureName: string) => {
    Alert.alert(featureName, "Tính năng này đang được phát triển và sẽ sớm ra mắt.");
  };

  const handleShowTerms = () => {
    Alert.alert(
      "Điều khoản & Điều kiện",
      "Khách thuê chịu trách nhiệm bảo quản xe, tuân thủ luật giao thông và chỉ được hủy đơn đã xác nhận trước thời điểm nhận xe tối thiểu 24 giờ.",
    );
  };

  const handleShowPrivacy = () => {
    Alert.alert(
      "Chính sách bảo mật",
      "Thông tin cá nhân của bạn chỉ được sử dụng để xác nhận danh tính và xử lý đơn thuê xe trên hệ thống DinoGo.",
    );
  };

  const executeSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await signOutUser();
      setShowLogoutDialog(false);
    } catch (error) {
      setShowLogoutDialog(false);
      Alert.alert("Không thể đăng xuất", getAuthErrorMessage(error));
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleSignOutPress = () => {
    if (isSigningOut) return;
    setShowLogoutDialog(true);
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <StatusBar style="dark" />
        <View style={styles.guestHeader}>
          <Text style={styles.headerTitle}>Tài khoản</Text>
        </View>

        <View style={styles.guestBody}>
          <View style={styles.guestCard}>
            <View style={styles.guestIconCircle}>
              <Feather name="user" size={28} color={colors.primary} />
            </View>
            <Text style={styles.guestTitle}>Bạn chưa đăng nhập</Text>
            <Text style={styles.guestSubtitle}>
              Đăng nhập để đặt xe, theo dõi lịch trình và quản lý thông tin cá nhân của bạn.
            </Text>

            <View style={styles.guestActions}>
              <Pressable
                onPress={() => router.push("/(auth)/login")}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Đăng nhập</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/(auth)/register")}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>Tạo tài khoản</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHeader}>
          <Text style={styles.headerTitle}>Tài khoản</Text>

          <View style={styles.userBlock}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarInitials}>
                {getInitials(user.fullName)}
              </Text>
            </View>

            <View style={styles.textGroup}>
              <Text style={styles.userName}>{user.fullName}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuSection}>
          <View style={styles.menuCard}>
            <MenuRow
              icon="user"
              label="Thông tin cá nhân"
              disabled={isSigningOut}
              onPress={() => router.push("/(user)/profile/info")}
            />
            <MenuRow
              icon="calendar"
              label="Đặt chỗ của tôi"
              disabled={isSigningOut}
              onPress={() => router.push("/(user)/(tabs)/bookings")}
            />
            <MenuRow
              icon="heart"
              label="Xe yêu thích"
              disabled={isSigningOut}
              onPress={() => handleComingSoon("Xe yêu thích")}
            />
            <MenuRow
              icon="bell"
              label="Thông báo"
              disabled={isSigningOut}
              onPress={() => handleComingSoon("Thông báo")}
            />
            <MenuRow
              icon="lock"
              label="Đổi mật khẩu"
              disabled={isSigningOut}
              onPress={() => handleComingSoon("Đổi mật khẩu")}
            />

            <View style={styles.divider} />

            <MenuRow
              icon="file-text"
              label="Điều khoản & Điều kiện"
              disabled={isSigningOut}
              onPress={handleShowTerms}
            />
            <MenuRow
              icon="shield"
              label="Chính sách bảo mật"
              disabled={isSigningOut}
              onPress={handleShowPrivacy}
            />

            <View style={styles.divider} />

            <MenuRow
              icon="log-out"
              label="Đăng xuất"
              danger
              loading={isSigningOut}
              onPress={handleSignOutPress}
            />
          </View>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showLogoutDialog}
        icon="log-out"
        title="Đăng xuất?"
        description="Bạn cần đăng nhập lại để xem và quản lý các chuyến đi của mình."
        cancelLabel="Ở lại"
        confirmLabel="Đăng xuất"
        destructive
        loading={isSigningOut}
        onCancel={() => setShowLogoutDialog(false)}
        onConfirm={() => void executeSignOut()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: "#F8F9FA",
    paddingBottom: spacing.lg,
  },
  profileHeader: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    alignItems: "center",
    paddingTop: spacing.md,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  guestHeader: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  userBlock: {
    alignItems: "center",
    gap: 12,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.white,
  },
  textGroup: {
    alignItems: "center",
    gap: spacing.xs,
  },
  userName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  userEmail: {
    fontSize: 14,
    color: "#4B5563",
  },
  menuSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  menuRowPressed: {
    opacity: 0.7,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapDanger: {
    backgroundColor: "#FEE2E2",
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "500",
    color: "#111827",
  },
  menuLabelDanger: {
    color: "#EF4444",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 2,
  },
  guestBody: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  guestCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    gap: 12,
  },
  guestIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  guestTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  guestSubtitle: {
    fontSize: 14,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 20,
  },
  guestActions: {
    width: "100%",
    gap: 12,
    marginTop: spacing.sm,
  },
  primaryButton: {
    height: 48,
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
  secondaryButton: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
});
