import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { colors, radius, spacing } from "../../../constants/theme";
import { SEED_CARS } from "../../../data/seedCars";
import { carKeys, useAllCars } from "../../../hooks";
import { seedCarsToFirestore } from "../../../services/seedService";
import { useAuthStore } from "../../../stores/useAuthStore";
import { getAuthErrorMessage } from "../../../utils/authErrorMessages";

function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function getInitials(fullName: string | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const { data: cars = [], isLoading, isError, isRefetching, refetch } =
    useAllCars();
  const [isSeeding, setIsSeeding] = useState(false);

  const fleetStats = useMemo(() => {
    let active = 0;
    let maintenance = 0;
    let inactive = 0;

    for (const car of cars) {
      if (car.status === "active") active += 1;
      else if (car.status === "maintenance") maintenance += 1;
      else if (car.status === "inactive") inactive += 1;
    }

    return {
      total: cars.length,
      active,
      maintenance,
      inactive,
    };
  }, [cars]);

  const handleSeedCars = async () => {
    if (isSeeding) return;
    setIsSeeding(true);

    try {
      const result = await seedCarsToFirestore();
      await queryClient.invalidateQueries({ queryKey: carKeys.all });
      Alert.alert(
        "Nạp dữ liệu mẫu hoàn tất",
        `Đã thêm ${result.created} xe mới, cập nhật ${result.updated} xe, bỏ qua ${result.skipped} xe (tổng ${result.total} mẫu xe).`,
      );
    } catch (error) {
      Alert.alert("Lỗi nạp dữ liệu mẫu", getAuthErrorMessage(error));
    } finally {
      setIsSeeding(false);
    }
  };

  const handleNotificationPress = () => {
    Alert.alert("Thông báo", "Hiện chưa có thông báo mới nào.");
  };

  const formatStatValue = (value: number): string =>
    isLoading ? "—" : String(value);

  const adminDisplayName = user?.fullName?.trim() || "Admin";
  const pendingBookingsCount = 0;
  const ongoingBookingsCount = 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.headerBar}>
          <View style={styles.adminInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitials}>
                {getInitials(user?.fullName)}
              </Text>
            </View>

            <View style={styles.greetingText}>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                {getGreetingByHour()}, {adminDisplayName} 👋
              </Text>
              <Text style={styles.greetingSubtitle} numberOfLines={1}>
                Hệ thống quản trị DinoGo
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleNotificationPress}
            style={({ pressed }) => [
              styles.notificationBtn,
              pressed && styles.pressed,
            ]}
            accessibilityLabel="Thông báo"
          >
            <Feather name="bell" size={20} color="#111827" />
          </Pressable>
        </View>

        {isError && (
          <View style={styles.errorBanner}>
            <View style={styles.errorTextGroup}>
              <Text style={styles.errorTitle}>Không thể tải dữ liệu đội xe</Text>
              <Text style={styles.errorSubtitle}>
                Kiểm tra kết nối mạng và thử lại.
              </Text>
            </View>
            <Pressable
              onPress={() => void refetch()}
              style={({ pressed }) => [
                styles.retryChip,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.retryChipText}>Thử lại</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <Pressable
              onPress={() => router.push("/(admin)/(tabs)/cars")}
              style={({ pressed }) => [
                styles.statCard,
                styles.statCardPrimary,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, styles.statLabelWhite]}>
                  TỔNG XE
                </Text>
                <View style={[styles.statIconBox, styles.statIconBoxWhite]}>
                  <Feather name="truck" size={14} color={colors.white} />
                </View>
              </View>
              <Text style={[styles.statValue, styles.statValueWhite]}>
                {formatStatValue(fleetStats.total)}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(admin)/(tabs)/cars")}
              style={({ pressed }) => [
                styles.statCard,
                styles.statCardSuccess,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, { color: "#10B981" }]}>
                  SẴN SÀNG
                </Text>
                <View
                  style={[
                    styles.statIconBox,
                    { backgroundColor: "rgba(16, 185, 129, 0.14)" },
                  ]}
                >
                  <Feather name="check-circle" size={14} color="#10B981" />
                </View>
              </View>
              <Text style={[styles.statValue, { color: "#10B981" }]}>
                {formatStatValue(fleetStats.active)}
              </Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <Pressable
              onPress={() => router.push("/(admin)/(tabs)/bookings")}
              style={({ pressed }) => [
                styles.statCard,
                styles.statCardInfo,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, { color: "#3B82F6" }]}>
                  ĐANG THUÊ
                </Text>
                <View
                  style={[
                    styles.statIconBox,
                    { backgroundColor: "rgba(59, 130, 246, 0.14)" },
                  ]}
                >
                  <Feather name="key" size={14} color="#3B82F6" />
                </View>
              </View>
              <Text style={[styles.statValue, { color: "#3B82F6" }]}>
                {formatStatValue(ongoingBookingsCount)}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(admin)/(tabs)/cars")}
              style={({ pressed }) => [
                styles.statCard,
                styles.statCardWarning,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, { color: "#F59E0B" }]}>
                  BẢO DƯỠNG
                </Text>
                <View
                  style={[
                    styles.statIconBox,
                    { backgroundColor: "rgba(245, 158, 11, 0.14)" },
                  ]}
                >
                  <Feather name="tool" size={14} color="#F59E0B" />
                </View>
              </View>
              <Text style={[styles.statValue, { color: "#F59E0B" }]}>
                {formatStatValue(fleetStats.maintenance)}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <Pressable
            onPress={() => router.push("/(admin)/(tabs)/bookings")}
            style={({ pressed }) => [
              styles.summaryPill,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.dot, { backgroundColor: "#F59E0B" }]} />
            <Text style={styles.summaryText}>
              Chờ duyệt:{" "}
              <Text style={styles.summaryCount}>{pendingBookingsCount}</Text>
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/(admin)/(tabs)/bookings")}
            style={({ pressed }) => [
              styles.summaryPill,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.dot, { backgroundColor: "#3B82F6" }]} />
            <Text style={styles.summaryText}>
              Đang cho thuê:{" "}
              <Text style={styles.summaryCount}>{ongoingBookingsCount}</Text>
            </Text>
          </Pressable>
        </View>

        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Booking gần đây</Text>
            <Pressable
              onPress={() => router.push("/(admin)/(tabs)/bookings")}
              hitSlop={8}
            >
              <Text style={styles.sectionAction}>Xem tất cả</Text>
            </Pressable>
          </View>

          <View style={styles.emptyBookingsCard}>
            <View style={styles.emptyIconCircle}>
              <Feather name="calendar" size={22} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Chưa có đơn đặt xe nào</Text>
            <Text style={styles.emptySubtitle}>
              Các yêu cầu thuê xe mới từ khách hàng sẽ hiển thị tại đây ngay khi Booking Engine đi vào hoạt động.
            </Text>
          </View>
        </View>

        {__DEV__ && (
          <View style={styles.devCard}>
            <Text style={styles.devLabel}>Công cụ phát triển (Dev Only)</Text>
            <Pressable
              onPress={() => void handleSeedCars()}
              disabled={isSeeding}
              style={({ pressed }) => [
                styles.seedButton,
                isSeeding && styles.buttonDisabled,
                pressed && !isSeeding && styles.pressed,
              ]}
            >
              {isSeeding ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.seedButtonText}>
                  Nạp / Cập nhật dữ liệu mẫu ({SEED_CARS.length} xe)
                </Text>
              )}
            </Pressable>
          </View>
        )}
      </ScrollView>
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
    gap: 20,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  adminInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.white,
  },
  greetingText: {
    flex: 1,
    gap: 2,
  },
  greetingTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  greetingSubtitle: {
    fontSize: 13,
    color: "#4B5563",
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: radius.md,
    padding: 12,
    gap: 12,
  },
  errorTextGroup: {
    flex: 1,
    gap: 2,
  },
  errorTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.danger,
  },
  errorSubtitle: {
    fontSize: 12,
    color: "#991B1B",
  },
  retryChip: {
    backgroundColor: colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  retryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  statsGrid: {
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 12,
  },
  statCardPrimary: {
    backgroundColor: colors.primary,
  },
  statCardSuccess: {
    backgroundColor: "rgba(16, 185, 129, 0.08)",
  },
  statCardInfo: {
    backgroundColor: "rgba(59, 130, 246, 0.08)",
  },
  statCardWarning: {
    backgroundColor: "rgba(245, 158, 11, 0.08)",
  },
  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  statLabelWhite: {
    color: "rgba(255, 255, 255, 0.85)",
  },
  statIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  statIconBoxWhite: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
  },
  statValueWhite: {
    color: colors.white,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },
  summaryPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    padding: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  summaryText: {
    flex: 1,
    fontSize: 13,
    color: "#4B5563",
  },
  summaryCount: {
    fontWeight: "700",
    color: "#111827",
  },
  recentSection: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  emptyBookingsCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: "center",
    gap: 8,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 19,
  },
  devCard: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 10,
  },
  devLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  seedButton: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  seedButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.white,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
});
