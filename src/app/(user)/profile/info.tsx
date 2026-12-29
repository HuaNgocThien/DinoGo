import {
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
import dayjs from "dayjs";
import { colors, radius, spacing } from "../../../constants/theme";
import { useAuthStore } from "../../../stores/useAuthStore";
import { UserDoc } from "../../../types";

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatMemberSince(createdAt: UserDoc["createdAt"] | undefined): string {
  if (createdAt && typeof createdAt.toDate === "function") {
    return `Thành viên từ ${dayjs(createdAt.toDate()).format("DD/MM/YYYY")}`;
  }
  return "Thành viên DinoGo";
}

export default function InfoProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const fullName = user?.fullName?.trim() || "Người dùng DinoGo";
  const phone = user?.phone?.trim() || "Chưa cập nhật";
  const email = user?.email || "";
  const memberBadgeLabel = formatMemberSince(user?.createdAt);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="dark" />

      <View style={styles.headerBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          accessibilityLabel="Quay lại"
        >
          <Feather name="arrow-left" size={24} color="#111827" />
        </Pressable>

        <Text style={styles.headerTitle}>Thông tin cá nhân</Text>

        <Pressable
          onPress={() => router.push("/(user)/profile/edit")}
          hitSlop={8}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          accessibilityLabel="Chỉnh sửa hồ sơ"
        >
          <Feather name="edit-2" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.identityBlock}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarInitials}>{getInitials(fullName)}</Text>
          </View>

          <Text style={styles.displayName}>{fullName}</Text>

          <View style={styles.memberBadge}>
            <Feather name="calendar" size={13} color={colors.primary} />
            <Text style={styles.memberBadgeText}>{memberBadgeLabel}</Text>
          </View>
        </View>

        <View style={styles.infoFields}>
          <View style={styles.infoField}>
            <Text style={styles.label}>Họ và tên</Text>
            <View style={styles.valueBox}>
              <Text style={styles.valueText}>{fullName}</Text>
            </View>
          </View>

          <View style={styles.infoField}>
            <Text style={styles.label}>Số điện thoại</Text>
            <View style={styles.valueBox}>
              <Text
                style={[
                  styles.valueText,
                  !user?.phone?.trim() && styles.placeholderText,
                ]}
              >
                {phone}
              </Text>
            </View>
          </View>

          <View style={styles.infoField}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.valueBox}>
              <Text style={styles.valueText} numberOfLines={1}>
                {email}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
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
  iconButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  bodyContent: {
    flexGrow: 1,
    alignItems: "center",
    padding: spacing.lg,
    gap: spacing.xl,
  },
  identityBlock: {
    alignItems: "center",
    gap: 10,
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
    marginBottom: 4,
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.white,
  },
  displayName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  memberBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  infoFields: {
    width: "100%",
    gap: 20,
  },
  infoField: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  valueBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 50,
  },
  valueText: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  pressed: {
    opacity: 0.7,
  },
});
