import { ComponentProps, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import { ConfirmDialog } from "../../../components";
import { colors, radius, spacing } from "../../../constants/theme";
import { signOutUser } from "../../../services/authService";
import { useAuthStore } from "../../../stores/useAuthStore";
import { getAuthErrorMessage } from "../../../utils/authErrorMessages";

type FeatherIconName = ComponentProps<typeof Feather>["name"];

interface AdminMenuRowProps {
  icon: FeatherIconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}

function getInitials(fullName: string | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function AdminMenuRow({
  icon,
  label,
  onPress,
  danger = false,
  disabled = false,
}: AdminMenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.menuRow,
        pressed && !disabled && styles.rowPressed,
      ]}
    >
      <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
        <Feather
          name={icon}
          size={18}
          color={danger ? "#B42318" : colors.primary}
        />
      </View>

      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>
        {label}
      </Text>

      {!danger && <Feather name="chevron-right" size={16} color="#9CA3AF" />}
    </Pressable>
  );
}

export default function AdminProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const [isLogoutDialogVisible, setIsLogoutDialogVisible] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const adminName = user?.fullName?.trim() || "Admin";
  const adminEmail = user?.email || "Hệ thống quản trị DinoGo";
  const adminPhone = user?.phone?.trim() || "Chưa cập nhật";

  const handleShowAdminInfo = () => {
    Alert.alert(
      "Thông tin quản trị viên",
      `Họ tên: ${adminName}\nEmail: ${adminEmail}\nSố điện thoại: ${adminPhone}\nVai trò: Quản trị viên`,
    );
  };

  const handleComingSoon = (featureName: string) => {
    Alert.alert(
      featureName,
      "Tính năng này đang được phát triển và sẽ sớm ra mắt.",
    );
  };

  const handleShowTerms = () => {
    Alert.alert(
      "Điều khoản & Điều kiện",
      "Quản trị viên DinoGo chịu trách nhiệm quản lý đội xe, duyệt đơn thuê minh bạch và bảo mật thông tin khách hàng theo quy định nội bộ.",
    );
  };

  const handleShowPrivacy = () => {
    Alert.alert(
      "Chính sách bảo mật",
      "Mọi dữ liệu tài khoản và đơn thuê trên hệ thống DinoGo được bảo vệ bởi Firebase Authentication và Firestore Security Rules.",
    );
  };

  const handleConfirmSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await signOutUser();
      setIsLogoutDialogVisible(false);
    } catch (error) {
      setIsLogoutDialogVisible(false);
      Alert.alert("Không thể đăng xuất", getAuthErrorMessage(error));
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.adminCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>
              {getInitials(user?.fullName)}
            </Text>
          </View>

          <View style={styles.identityCol}>
            <Text style={styles.adminName} numberOfLines={1}>
              {adminName}
            </Text>
            <Text style={styles.adminSubtitle} numberOfLines={1}>
              {adminEmail}
            </Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>Quản trị viên</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cài đặt tài khoản</Text>
          <View style={styles.card}>
            <AdminMenuRow
              icon="user"
              label="Thông tin cá nhân"
              disabled={isSigningOut}
              onPress={handleShowAdminInfo}
            />
            <View style={styles.divider} />
            <AdminMenuRow
              icon="lock"
              label="Đổi mật khẩu"
              disabled={isSigningOut}
              onPress={() => handleComingSoon("Đổi mật khẩu")}
            />
            <View style={styles.divider} />
            <AdminMenuRow
              icon="bell"
              label="Thông báo"
              disabled={isSigningOut}
              onPress={() => handleComingSoon("Thông báo")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pháp lý</Text>
          <View style={styles.card}>
            <AdminMenuRow
              icon="file-text"
              label="Điều khoản & Điều kiện"
              disabled={isSigningOut}
              onPress={handleShowTerms}
            />
            <View style={styles.divider} />
            <AdminMenuRow
              icon="shield"
              label="Chính sách bảo mật"
              disabled={isSigningOut}
              onPress={handleShowPrivacy}
            />
          </View>
        </View>

        <View style={styles.card}>
          <AdminMenuRow
            icon="log-out"
            label="Đăng xuất"
            danger
            disabled={isSigningOut}
            onPress={() => setIsLogoutDialogVisible(true)}
          />
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={isLogoutDialogVisible}
        icon="log-out"
        title="Đăng xuất"
        description="Bạn có chắc chắn muốn đăng xuất khỏi tài khoản Quản trị viên DinoGo?"
        cancelLabel="Hủy"
        confirmLabel="Đăng xuất"
        destructive
        loading={isSigningOut}
        onCancel={() => setIsLogoutDialogVisible(false)}
        onConfirm={() => void handleConfirmSignOut()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: 22,
  },
  adminCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 124,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#334C6C",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.white,
  },
  identityCol: {
    flex: 1,
    alignItems: "flex-start",
    gap: 4,
  },
  adminName: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.white,
  },
  adminSubtitle: {
    fontSize: 13,
    color: "#DCE5F2",
  },
  roleBadge: {
    marginTop: 2,
    backgroundColor: "#334C6C",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.white,
  },
  section: {
    gap: 9,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 14,
  },
  rowPressed: {
    backgroundColor: "#F8F9FA",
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
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: "#111827",
  },
  menuLabelDanger: {
    color: "#B42318",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
  },
});
