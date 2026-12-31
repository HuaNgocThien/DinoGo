import { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { colors, radius, spacing } from "../../../constants/theme";
import { useCarDetail } from "../../../hooks";
import { useAuthStore } from "../../../stores/useAuthStore";
import { useBookingDraftStore } from "../../../stores/useBookingDraftStore";
import {
  CATEGORY_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_LABELS,
} from "../../../utils/carFilters";
import { formatVnd } from "../../../utils/formatCurrency";

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function CarDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setDraft = useBookingDraftStore((s) => s.setDraft);
  const { data: car, isLoading, isError, refetch } = useCarDetail(id);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleGalleryScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setActiveImageIndex(index);
  };

  const handleBookNow = () => {
    if (!car || car.status !== "active") return;
    setDraft({ carId: car.id });

    if (!user) {
      router.push("/(auth)/login");
      return;
    }

    router.push("/(user)/booking/select-date");
  };

  if (isLoading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.stateSubtitle}>Đang tải thông tin xe...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.centerBox}>
        <Feather name="wifi-off" size={32} color={colors.danger} />
        <Text style={styles.stateTitle}>Không thể tải thông tin xe</Text>
        <Text style={styles.stateSubtitle}>
          Vui lòng kiểm tra kết nối mạng và thử lại.
        </Text>
        <Pressable
          onPress={() => void refetch()}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </Pressable>
      </View>
    );
  }

  if (!car) {
    return (
      <View style={styles.centerBox}>
        <Feather name="alert-circle" size={32} color={colors.primary} />
        <Text style={styles.stateTitle}>Không tìm thấy xe</Text>
        <Text style={styles.stateSubtitle}>
          Mẫu xe này không tồn tại hoặc đã ngừng khai thác.
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.retryButtonText}>Quay lại</Text>
        </Pressable>
      </View>
    );
  }

  const isAvailable = car.status === "active";
  const images = car.images.filter(Boolean);

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.galleryContainer}>
          {images.length > 0 ? (
            <>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleGalleryScroll}
              >
                {images.map((uri, idx) => (
                  <Image
                    key={`${car.id}-img-${idx}`}
                    source={{ uri }}
                    style={styles.galleryImage}
                    contentFit="cover"
                    transition={200}
                  />
                ))}
              </ScrollView>

              {images.length > 1 && (
                <View style={styles.imageCounter}>
                  <Text style={styles.imageCounterText}>
                    {activeImageIndex + 1} / {images.length}
                  </Text>
                </View>
              )}
            </>
          ) : (
            <View style={styles.galleryFallback}>
              <Feather name="image" size={40} color="#9CA3AF" />
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.headerBlock}>
            <View style={styles.badgesRow}>
              <View style={styles.brandBadge}>
                <Text style={styles.brandBadgeText}>{car.brand}</Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>
                  {CATEGORY_LABELS[car.category]}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  !isAvailable && styles.statusBadgeUnavailable,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    !isAvailable && styles.statusBadgeTextUnavailable,
                  ]}
                >
                  {isAvailable ? "Sẵn sàng" : "Tạm ngừng"}
                </Text>
              </View>
            </View>

            <Text style={styles.carTitle}>{car.name}</Text>

            <View style={styles.branchRow}>
              <Feather name="map-pin" size={14} color={colors.primary} />
              <Text style={styles.branchText}>
                {car.branch?.trim() || "Chi nhánh chính"}
              </Text>
            </View>
          </View>

          <View style={styles.specsGrid}>
            <View style={styles.specCard}>
              <Feather name="calendar" size={18} color={colors.primary} />
              <Text style={styles.specLabel}>Đời xe</Text>
              <Text style={styles.specValue}>
                {car.year ? String(car.year) : "—"}
              </Text>
            </View>

            <View style={styles.specCard}>
              <Feather name="users" size={18} color={colors.primary} />
              <Text style={styles.specLabel}>Số chỗ</Text>
              <Text style={styles.specValue}>{car.seats} chỗ</Text>
            </View>

            <View style={styles.specCard}>
              <Feather name="settings" size={18} color={colors.primary} />
              <Text style={styles.specLabel}>Hộp số</Text>
              <Text style={styles.specValue}>
                {TRANSMISSION_LABELS[car.transmission]}
              </Text>
            </View>

            <View style={styles.specCard}>
              <Feather name="zap" size={18} color={colors.primary} />
              <Text style={styles.specLabel}>Nhiên liệu</Text>
              <Text style={styles.specValue}>
                {FUEL_TYPE_LABELS[car.fuelType]}
              </Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>Mô tả xe</Text>
            <Text style={styles.descriptionText}>{car.description}</Text>
          </View>

          <View style={styles.availabilityCard}>
            <View style={styles.availabilityHeader}>
              <Feather name="calendar" size={18} color={colors.primary} />
              <Text style={styles.availabilityTitle}>Lịch khả dụng theo ngày</Text>
            </View>
            <Text style={styles.availabilityDesc}>
              Bấm &quot;Đặt xe ngay&quot; để chọn ngày nhận/trả xe và kiểm tra trực tiếp các ngày còn trống của xe này.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.bottomPrice}>
          <Text style={styles.bottomPriceLabel}>Đơn giá thuê</Text>
          <View style={styles.bottomPriceRow}>
            <Text style={styles.bottomPriceAmount}>
              {formatVnd(car.pricePerDay)}
            </Text>
            <Text style={styles.bottomPriceUnit}>/ngày</Text>
          </View>
        </View>

        <Pressable
          onPress={handleBookNow}
          disabled={!isAvailable}
          style={({ pressed }) => [
            styles.bookButton,
            !isAvailable && styles.bookButtonDisabled,
            pressed && isAvailable && styles.pressed,
          ]}
        >
          <Text style={styles.bookButtonText}>
            {isAvailable ? "Đặt xe ngay" : "Tạm ngừng"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.white,
    gap: 10,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginTop: 4,
  },
  stateSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  galleryContainer: {
    width: SCREEN_WIDTH,
    height: 250,
    backgroundColor: "#F3F4F6",
    position: "relative",
  },
  galleryImage: {
    width: SCREEN_WIDTH,
    height: 250,
  },
  galleryFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  imageCounter: {
    position: "absolute",
    bottom: 12,
    right: 16,
    backgroundColor: "rgba(17, 24, 39, 0.7)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  imageCounterText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.white,
  },
  content: {
    padding: spacing.lg,
    gap: 20,
  },
  headerBlock: {
    gap: 8,
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  brandBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  brandBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.white,
  },
  categoryBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
  },
  statusBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeUnavailable: {
    backgroundColor: "#FEF2F2",
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10B981",
  },
  statusBadgeTextUnavailable: {
    color: colors.danger,
  },
  carTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  branchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  branchText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#4B5563",
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  specCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.md,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  specLabel: {
    fontSize: 11,
    color: "#6B7280",
  },
  specValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
  },
  sectionBlock: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  descriptionText: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 22,
  },
  availabilityCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  availabilityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  availabilityTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  availabilityDesc: {
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 19,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: colors.white,
    gap: spacing.md,
  },
  bottomPrice: {
    gap: 2,
  },
  bottomPriceLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  bottomPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  bottomPriceAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.primary,
  },
  bottomPriceUnit: {
    fontSize: 12,
    color: "#4B5563",
  },
  bookButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  bookButtonDisabled: {
    opacity: 0.5,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
