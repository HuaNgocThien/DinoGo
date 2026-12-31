import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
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
import { FlashList } from "@shopify/flash-list";
import { CarCard, CarCardSkeleton } from "../../../components";
import { colors, radius, spacing } from "../../../constants/theme";
import { useActiveCars } from "../../../hooks";
import { CAR_CATEGORIES } from "../../../schemas/carSchema";
import { useAuthStore } from "../../../stores/useAuthStore";
import { useCarFilterStore } from "../../../stores/useCarFilterStore";
import { CarCategory, CarDoc, Transmission } from "../../../types";
import {
  CarSortKey,
  CATEGORY_LABELS,
  countActiveAdvancedFilters,
  filterCars,
  hasAnyActiveFilter,
  PRICE_RANGE_LABELS,
  PriceRangeKey,
  SORT_LABELS,
  TRANSMISSION_LABELS,
} from "../../../utils/carFilters";

const SEARCH_DEBOUNCE_MS = 300;
const SEAT_OPTIONS: (number | "all")[] = ["all", 4, 5, 7];
const PRICE_OPTIONS: PriceRangeKey[] = [
  "all",
  "under_700k",
  "700k_to_1500k",
  "over_1500k",
];
const SORT_OPTIONS: CarSortKey[] = ["newest", "price_asc", "price_desc"];
const TRANSMISSION_OPTIONS: (Transmission | "all")[] = [
  "all",
  "automatic",
  "manual",
];

function getFirstName(fullName: string | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Khách";
  return parts[parts.length - 1];
}

function getInitials(fullName: string | undefined): string {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: cars = [], isLoading, isError, isRefetching, refetch } =
    useActiveCars();

  const searchQuery = useCarFilterStore((s) => s.searchQuery);
  const category = useCarFilterStore((s) => s.category);
  const transmission = useCarFilterStore((s) => s.transmission);
  const seats = useCarFilterStore((s) => s.seats);
  const priceRange = useCarFilterStore((s) => s.priceRange);
  const sortBy = useCarFilterStore((s) => s.sortBy);
  const setSearchQuery = useCarFilterStore((s) => s.setSearchQuery);
  const setCategory = useCarFilterStore((s) => s.setCategory);
  const setTransmission = useCarFilterStore((s) => s.setTransmission);
  const setSeats = useCarFilterStore((s) => s.setSeats);
  const setPriceRange = useCarFilterStore((s) => s.setPriceRange);
  const setSortBy = useCarFilterStore((s) => s.setSortBy);
  const resetFilters = useCarFilterStore((s) => s.resetFilters);

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, setSearchQuery]);

  const criteria = useMemo(
    () => ({
      searchQuery,
      category,
      transmission,
      seats,
      priceRange,
      sortBy,
    }),
    [searchQuery, category, transmission, seats, priceRange, sortBy],
  );

  const filteredCars = useMemo(
    () => filterCars(cars, criteria),
    [cars, criteria],
  );

  const advancedFilterCount = countActiveAdvancedFilters(criteria);
  const anyFilterActive = hasAnyActiveFilter(criteria);

  const handleResetAllFilters = useCallback(() => {
    setSearchInput("");
    resetFilters();
  }, [resetFilters]);

  const handleNotificationPress = () => {
    Alert.alert("Thông báo", "Hiện chưa có thông báo mới nào.");
  };

  const renderCarItem = useCallback(
    ({ item }: { item: CarDoc }) => (
      <CarCard
        car={item}
        onPress={() => router.push(`/(user)/cars/${item.id}`)}
      />
    ),
    [router],
  );

  const categoryOptions: (CarCategory | "all")[] = [
    "all",
    ...CAR_CATEGORIES,
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.push("/(user)/(tabs)/profile")}
            style={styles.userInfo}
          >
            <View style={styles.avatar}>
              {user ? (
                <Text style={styles.avatarInitials}>
                  {getInitials(user.fullName)}
                </Text>
              ) : (
                <Feather name="user" size={20} color={colors.white} />
              )}
            </View>

            <View style={styles.greetingText}>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                Xin chào, {getFirstName(user?.fullName)} 👋
              </Text>
              <Text style={styles.greetingSubtitle} numberOfLines={1}>
                {user
                  ? "Khám phá đội xe DinoGo"
                  : "Đăng nhập để đặt xe nhanh hơn"}
              </Text>
            </View>
          </Pressable>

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

        <View style={styles.searchCardWrapper}>
          <View style={styles.searchCard}>
            <View style={styles.searchInputRow}>
              <Feather name="search" size={18} color="#6B7280" />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm theo tên xe, hãng (VD: CX-5, VinFast...)"
                placeholderTextColor="#9CA3AF"
                value={searchInput}
                onChangeText={setSearchInput}
                returnKeyType="search"
                autoCorrect={false}
              />
              {searchInput.length > 0 && (
                <Pressable
                  onPress={() => {
                    setSearchInput("");
                    setSearchQuery("");
                  }}
                  hitSlop={8}
                  accessibilityLabel="Xóa từ khóa"
                >
                  <Feather name="x-circle" size={17} color="#9CA3AF" />
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={() => setIsFilterModalOpen(true)}
              style={({ pressed }) => [
                styles.filterTriggerBtn,
                advancedFilterCount > 0 && styles.filterTriggerBtnActive,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Bộ lọc nâng cao"
            >
              <Feather
                name="sliders"
                size={18}
                color={advancedFilterCount > 0 ? colors.white : colors.primary}
              />
              {advancedFilterCount > 0 && (
                <View style={styles.filterCountBadge}>
                  <Text style={styles.filterCountText}>
                    {advancedFilterCount}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.categoriesWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {categoryOptions.map((item) => {
              const isSelected = category === item;
              const label =
                item === "all" ? "Tất cả" : CATEGORY_LABELS[item];

              return (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.categoryPill,
                    isSelected && styles.categoryPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      isSelected && styles.categoryPillTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Xe dành cho bạn{!isLoading && !isError ? ` (${filteredCars.length})` : ""}
          </Text>

          {anyFilterActive ? (
            <Pressable onPress={handleResetAllFilters} hitSlop={8}>
              <Text style={styles.sectionAction}>Xóa bộ lọc</Text>
            </Pressable>
          ) : (
            <Text style={styles.sectionHint}>Sẵn sàng giao xe</Text>
          )}
        </View>

        <View style={styles.listContainer}>
          {isLoading ? (
            <ScrollView
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            >
              <CarCardSkeleton />
              <CarCardSkeleton />
              <CarCardSkeleton />
            </ScrollView>
          ) : isError ? (
            <View style={styles.stateBox}>
              <View style={styles.stateIconCircle}>
                <Feather name="wifi-off" size={28} color={colors.danger} />
              </View>
              <Text style={styles.stateTitle}>Không thể tải danh sách xe</Text>
              <Text style={styles.stateSubtitle}>
                Vui lòng kiểm tra kết nối mạng và thử tải lại.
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
                <View style={styles.stateBox}>
                  <View style={styles.stateIconCircle}>
                    <Feather name="search" size={28} color={colors.primary} />
                  </View>
                  <Text style={styles.stateTitle}>
                    {anyFilterActive
                      ? "Không tìm thấy xe phù hợp"
                      : "Chưa có xe đang khai thác"}
                  </Text>
                  <Text style={styles.stateSubtitle}>
                    {anyFilterActive
                      ? "Thử thay đổi từ khóa hoặc nới lỏng bộ lọc để xem thêm xe."
                      : "Đội xe sẽ sớm được cập nhật. Kéo xuống để tải lại."}
                  </Text>
                  <Pressable
                    onPress={
                      anyFilterActive
                        ? handleResetAllFilters
                        : () => void refetch()
                    }
                    style={({ pressed }) => [
                      styles.stateButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.stateButtonText}>
                      {anyFilterActive ? "Xóa bộ lọc" : "Tải lại"}
                    </Text>
                  </Pressable>
                </View>
              }
            />
          )}
        </View>
      </View>

      <Modal
        visible={isFilterModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsFilterModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setIsFilterModalOpen(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bộ lọc tìm kiếm</Text>
              <Pressable
                onPress={() => setIsFilterModalOpen(false)}
                hitSlop={8}
              >
                <Feather name="x" size={22} color="#111827" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalBody}
            >
              <View style={styles.filterGroup}>
                <Text style={styles.filterGroupTitle}>Hộp số</Text>
                <View style={styles.chipWrap}>
                  {TRANSMISSION_OPTIONS.map((opt) => {
                    const active = transmission === opt;
                    const label =
                      opt === "all" ? "Tất cả" : TRANSMISSION_LABELS[opt];
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => setTransmission(opt)}
                        style={[
                          styles.filterChip,
                          active && styles.filterChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            active && styles.filterChipTextActive,
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.filterGroup}>
                <Text style={styles.filterGroupTitle}>Số chỗ ngồi</Text>
                <View style={styles.chipWrap}>
                  {SEAT_OPTIONS.map((opt) => {
                    const active = seats === opt;
                    const label = opt === "all" ? "Tất cả" : `${opt} chỗ`;
                    return (
                      <Pressable
                        key={String(opt)}
                        onPress={() => setSeats(opt)}
                        style={[
                          styles.filterChip,
                          active && styles.filterChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            active && styles.filterChipTextActive,
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.filterGroup}>
                <Text style={styles.filterGroupTitle}>Khoảng giá / ngày</Text>
                <View style={styles.chipWrap}>
                  {PRICE_OPTIONS.map((opt) => {
                    const active = priceRange === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => setPriceRange(opt)}
                        style={[
                          styles.filterChip,
                          active && styles.filterChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            active && styles.filterChipTextActive,
                          ]}
                        >
                          {PRICE_RANGE_LABELS[opt]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.filterGroup}>
                <Text style={styles.filterGroupTitle}>Sắp xếp theo</Text>
                <View style={styles.chipWrap}>
                  {SORT_OPTIONS.map((opt) => {
                    const active = sortBy === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => setSortBy(opt)}
                        style={[
                          styles.filterChip,
                          active && styles.filterChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            active && styles.filterChipTextActive,
                          ]}
                        >
                          {SORT_LABELS[opt]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable
                onPress={handleResetAllFilters}
                style={({ pressed }) => [
                  styles.modalResetBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.modalResetText}>Đặt lại</Text>
              </Pressable>

              <Pressable
                onPress={() => setIsFilterModalOpen(false)}
                style={({ pressed }) => [
                  styles.modalApplyBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.modalApplyText}>
                  Xem {filteredCars.length} xe
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  userInfo: {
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
    fontSize: 12,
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
  searchCardWrapper: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  searchInputRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    paddingVertical: 0,
  },
  filterTriggerBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  filterTriggerBtnActive: {
    backgroundColor: colors.primary,
  },
  filterCountBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  filterCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.white,
  },
  categoriesWrapper: {
    paddingBottom: spacing.md,
  },
  categoriesContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  categoryPill: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  categoryPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  categoryPillTextActive: {
    color: colors.white,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: "500",
    color: "#6B7280",
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  stateBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: spacing.lg,
    gap: 10,
  },
  stateIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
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
    paddingVertical: 11,
    borderRadius: 12,
  },
  stateButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "82%",
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  modalBody: {
    padding: spacing.lg,
    gap: 20,
  },
  filterGroup: {
    gap: 10,
  },
  filterGroupTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F8F9FA",
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#374151",
  },
  filterChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  modalFooter: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  modalResetBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  modalResetText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  modalApplyBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalApplyText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
