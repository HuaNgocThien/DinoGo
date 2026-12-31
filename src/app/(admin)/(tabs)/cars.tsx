import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { Feather } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { colors, radius, spacing } from "../../../constants/theme";
import { useAllCars, useUpdateCarStatus } from "../../../hooks";
import { CarDoc, CarStatus } from "../../../types";
import { getAuthErrorMessage } from "../../../utils/authErrorMessages";
import { formatPricePerDay } from "../../../utils/formatCurrency";

type StatusFilter = "all" | CarStatus;

const STATUS_BADGE_CONFIG: Record<
  CarStatus,
  { label: string; bg: string; color: string }
> = {
  active: {
    label: "Sẵn sàng",
    bg: "rgba(16, 185, 129, 0.1)",
    color: "#10B981",
  },
  maintenance: {
    label: "Bảo dưỡng",
    bg: "rgba(245, 158, 11, 0.12)",
    color: "#F59E0B",
  },
  inactive: {
    label: "Đã ẩn",
    bg: "#F3F4F6",
    color: "#6B7280",
  },
};

export default function AdminCarsScreen() {
  const router = useRouter();
  const { data: cars = [], isLoading, isError, isRefetching, refetch } =
    useAllCars();
  const updateStatusMutation = useUpdateCarStatus();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [updatingCarId, setUpdatingCarId] = useState<string | null>(null);

  const counts = useMemo(() => {
    let active = 0;
    let maintenance = 0;
    let inactive = 0;
    for (const car of cars) {
      if (car.status === "active") active += 1;
      else if (car.status === "maintenance") maintenance += 1;
      else if (car.status === "inactive") inactive += 1;
    }
    return { all: cars.length, active, maintenance, inactive };
  }, [cars]);

  const filteredCars = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cars.filter((car) => {
      if (statusFilter !== "all" && car.status !== statusFilter) {
        return false;
      }
      if (query.length > 0) {
        const matchesName = car.name.toLowerCase().includes(query);
        const matchesBrand = car.brand.toLowerCase().includes(query);
        const matchesPlate = car.plateNumber.toLowerCase().includes(query);
        const matchesBranch = (car.branch ?? "").toLowerCase().includes(query);
        return matchesName || matchesBrand || matchesPlate || matchesBranch;
      }
      return true;
    });
  }, [cars, searchQuery, statusFilter]);

  const executeStatusChange = useCallback(
    async (car: CarDoc, nextStatus: CarStatus) => {
      if (updatingCarId) return;
      setUpdatingCarId(car.id);

      try {
        await updateStatusMutation.mutateAsync({
          carId: car.id,
          status: nextStatus,
        });
      } catch (error) {
        Alert.alert("Không thể cập nhật trạng thái", getAuthErrorMessage(error));
      } finally {
        setUpdatingCarId(null);
      }
    },
    [updateStatusMutation, updatingCarId],
  );

  const handleOpenCarActions = useCallback(
    (car: CarDoc) => {
      const actions: {
        text: string;
        style?: "default" | "cancel" | "destructive";
        onPress?: () => void;
      }[] = [
        {
          text: "Chỉnh sửa thông tin",
          onPress: () => router.push(`/(admin)/cars/${car.id}/edit`),
        },
      ];

      if (car.status !== "active") {
        actions.push({
          text: "Chuyển sang Sẵn sàng",
          onPress: () => void executeStatusChange(car, "active"),
        });
      }

      if (car.status !== "maintenance") {
        actions.push({
          text: "Chuyển sang Bảo dưỡng",
          onPress: () => void executeStatusChange(car, "maintenance"),
        });
      }

      if (car.status !== "inactive") {
        actions.push({
          text: "Ẩn xe (Ngừng khai thác)",
          style: "destructive",
          onPress: () => void executeStatusChange(car, "inactive"),
        });
      }

      actions.push({ text: "Đóng", style: "cancel" });

      Alert.alert(car.name, `BKS: ${car.plateNumber}`, actions);
    },
    [executeStatusChange, router],
  );

  const renderCarItem = useCallback(
    ({ item }: { item: CarDoc }) => {
      const badge = STATUS_BADGE_CONFIG[item.status];
      const thumbnail = item.images[0];
      const isUpdatingThis = updatingCarId === item.id;

      return (
        <Pressable
          onPress={() => router.push(`/(admin)/cars/${item.id}/edit`)}
          style={({ pressed }) => [styles.carCard, pressed && styles.pressed]}
        >
          <View style={styles.thumbnailWrapper}>
            {thumbnail ? (
              <Image
                source={{ uri: thumbnail }}
                style={styles.thumbnail}
                contentFit="cover"
                transition={150}
              />
            ) : (
              <View style={styles.thumbnailFallback}>
                <Feather name="image" size={20} color="#9CA3AF" />
              </View>
            )}
          </View>

          <View style={styles.carDetails}>
            <Text style={styles.carName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.carPlate} numberOfLines={1}>
              BKS: {item.plateNumber}
              {item.year ? ` • ${item.year}` : ""}
            </Text>
            <Text style={styles.carPrice}>
              {formatPricePerDay(item.pricePerDay)}
            </Text>
          </View>

          <View style={styles.rightActionCol}>
            <Pressable
              onPress={() => handleOpenCarActions(item)}
              disabled={Boolean(updatingCarId)}
              hitSlop={10}
              style={styles.menuBtn}
              accessibilityLabel="Thao tác xe"
            >
              {isUpdatingThis ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Feather name="menu" size={18} color="#4B5563" />
              )}
            </Pressable>

            <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.statusBadgeText, { color: badge.color }]}>
                {badge.label}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [handleOpenCarActions, router, updatingCarId],
  );

  const filterChips: { key: StatusFilter; label: string }[] = [
    { key: "all", label: `Tất cả (${counts.all})` },
    { key: "active", label: `Sẵn sàng (${counts.active})` },
    { key: "maintenance", label: `Bảo dưỡng (${counts.maintenance})` },
    { key: "inactive", label: `Đã ẩn (${counts.inactive})` },
  ];

  const hasFilter = searchQuery.trim().length > 0 || statusFilter !== "all";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />

      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Quản lý xe</Text>

        <Pressable
          onPress={() => router.push("/(admin)/cars/new")}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Feather name="plus" size={15} color={colors.white} />
          <Text style={styles.addButtonText}>Thêm xe</Text>
        </Pressable>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm xe, biển số..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery("")}
              hitSlop={8}
              accessibilityLabel="Xóa tìm kiếm"
            >
              <Feather name="x-circle" size={16} color="#9CA3AF" />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.chipsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
        >
          {filterChips.map((chip) => {
            const active = statusFilter === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setStatusFilter(chip.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.listContainer}>
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.stateSubtitle}>Đang tải danh sách đội xe...</Text>
          </View>
        ) : isError ? (
          <View style={styles.centerState}>
            <Feather name="wifi-off" size={30} color={colors.danger} />
            <Text style={styles.stateTitle}>Không thể tải đội xe</Text>
            <Text style={styles.stateSubtitle}>
              Vui lòng kiểm tra kết nối mạng và thử lại.
            </Text>
            <Pressable
              onPress={() => void refetch()}
              style={({ pressed }) => [
                styles.stateButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.stateButtonText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <FlashList
            data={filteredCars}
            renderItem={renderCarItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            ListEmptyComponent={
              <View style={styles.centerState}>
                <Feather name="truck" size={30} color={colors.primary} />
                <Text style={styles.stateTitle}>
                  {hasFilter
                    ? "Không tìm thấy xe phù hợp"
                    : "Chưa có xe nào trong đội xe"}
                </Text>
                <Text style={styles.stateSubtitle}>
                  {hasFilter
                    ? "Thử đổi từ khóa hoặc chọn lại bộ lọc trạng thái."
                    : "Bấm \"+ Thêm xe\" để thêm mẫu xe đầu tiên."}
                </Text>
                <Pressable
                  onPress={
                    hasFilter
                      ? () => {
                          setSearchQuery("");
                          setStatusFilter("all");
                        }
                      : () => router.push("/(admin)/cars/new")
                  }
                  style={({ pressed }) => [
                    styles.stateButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.stateButtonText}>
                    {hasFilter ? "Xóa bộ lọc" : "Thêm xe mới"}
                  </Text>
                </Pressable>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.white,
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 44,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
    paddingVertical: 0,
  },
  chipsWrapper: {
    paddingBottom: spacing.md,
  },
  chipsContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4B5563",
  },
  chipTextActive: {
    color: colors.white,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  carCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.lg,
    padding: 12,
    marginBottom: 12,
  },
  thumbnailWrapper: {
    width: 90,
    height: 72,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  thumbnailFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  carDetails: {
    flex: 1,
    gap: 4,
  },
  carName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  carPlate: {
    fontSize: 13,
    color: "#4B5563",
  },
  carPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  rightActionCol: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  menuBtn: {
    width: 28,
    height: 28,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  centerState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: spacing.lg,
    gap: 10,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
  },
  stateSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 19,
  },
  stateButton: {
    marginTop: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  stateButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  pressed: {
    opacity: 0.88,
  },
});
