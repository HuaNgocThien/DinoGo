import { StyleSheet, View } from "react-native";
import { colors, radius, spacing } from "../constants/theme";

export function CarCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.imagePlaceholder} />
      <View style={styles.body}>
        <View style={styles.titleBar} />
        <View style={styles.subtitleBar} />
        <View style={styles.divider} />
        <View style={styles.footerRow}>
          <View style={styles.priceBar} />
          <View style={styles.badgeBar} />
        </View>
      </View>
    </View>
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
  imagePlaceholder: {
    width: "100%",
    height: 180,
    backgroundColor: "#E5E7EB",
  },
  body: {
    padding: spacing.md,
    gap: 12,
  },
  titleBar: {
    width: "65%",
    height: 20,
    borderRadius: 6,
    backgroundColor: "#E5E7EB",
  },
  subtitleBar: {
    width: "48%",
    height: 14,
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceBar: {
    width: 110,
    height: 18,
    borderRadius: 6,
    backgroundColor: "#E5E7EB",
  },
  badgeBar: {
    width: 68,
    height: 22,
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
  },
});
