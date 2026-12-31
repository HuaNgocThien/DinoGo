import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import { colors, radius, spacing } from "../constants/theme";
import { CarDoc } from "../types";
import {
  CATEGORY_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_LABELS,
} from "../utils/carFilters";
import { formatVnd } from "../utils/formatCurrency";

export interface CarCardProps {
  car: CarDoc;
  onPress: () => void;
}

export function CarCard({ car, onPress }: CarCardProps) {
  const thumbnail = car.images[0];
  const categoryLabel = CATEGORY_LABELS[car.category];
  const transmissionLabel = TRANSMISSION_LABELS[car.transmission];
  const fuelLabel = FUEL_TYPE_LABELS[car.fuelType];
  const yearPrefix = car.year ? `Đời ${car.year} • ` : "";
  const branchLabel = car.branch?.trim() || "Chi nhánh chính";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.imageContainer}>
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Feather name="image" size={32} color="#9CA3AF" />
          </View>
        )}

        <View style={styles.brandOverlay}>
          <Text style={styles.brandOverlayText}>{car.brand}</Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.titleRow}>
          <Text style={styles.carName} numberOfLines={1}>
            {car.name}
          </Text>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{categoryLabel}</Text>
          </View>
        </View>

        <Text style={styles.specsText} numberOfLines={1}>
          {yearPrefix}
          {transmissionLabel} • {car.seats} chỗ • {fuelLabel}
        </Text>

        <View style={styles.branchRow}>
          <Feather name="map-pin" size={13} color="#6B7280" />
          <Text style={styles.branchText} numberOfLines={1}>
            {branchLabel}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.priceRow}>
          <View style={styles.priceGroup}>
            <Text style={styles.priceAmount}>{formatVnd(car.pricePerDay)}</Text>
            <Text style={styles.priceUnit}>/ngày</Text>
          </View>

          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>Sẵn sàng</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  imageContainer: {
    width: "100%",
    height: 180,
    backgroundColor: "#F3F4F6",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  brandOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(26, 46, 74, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  brandOverlayText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.white,
  },
  details: {
    padding: spacing.md,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  carName: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  categoryTag: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
  },
  specsText: {
    fontSize: 13,
    color: "#4B5563",
  },
  branchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  branchText: {
    flex: 1,
    fontSize: 12,
    color: "#6B7280",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceGroup: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  priceAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  priceUnit: {
    fontSize: 12,
    color: "#4B5563",
  },
  statusBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10B981",
  },
});
