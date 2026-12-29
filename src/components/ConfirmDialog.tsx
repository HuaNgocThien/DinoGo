import { ComponentProps } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, radius, spacing } from "../constants/theme";

type FeatherIconName = ComponentProps<typeof Feather>["name"];

export interface ConfirmDialogProps {
  visible: boolean;
  icon?: FeatherIconName;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  visible,
  icon = "alert-circle",
  title,
  description,
  cancelLabel = "Hủy",
  confirmLabel = "Xác nhận",
  destructive = false,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const handleDismiss = () => {
    if (!loading) {
      onCancel();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <Pressable style={styles.backdrop} onPress={handleDismiss}>
        <Pressable
          style={styles.card}
          onPress={(event) => event.stopPropagation()}
        >
          <View style={styles.headerContent}>
            <View
              style={[
                styles.iconBadge,
                destructive ? styles.iconBadgeDanger : styles.iconBadgePrimary,
              ]}
            >
              <Feather
                name={icon}
                size={22}
                color={destructive ? "#B91C1C" : colors.primary}
              />
            </View>

            <View style={styles.textBlock}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.description}>{description}</Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={handleDismiss}
              disabled={loading}
              style={({ pressed }) => [
                styles.cancelButton,
                loading && styles.buttonDisabled,
                pressed && !loading && styles.pressed,
              ]}
            >
              <Text style={styles.cancelButtonText}>{cancelLabel}</Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={loading}
              style={({ pressed }) => [
                styles.confirmButton,
                destructive
                  ? styles.confirmButtonDanger
                  : styles.confirmButtonPrimary,
                loading && styles.buttonDisabled,
                pressed && !loading && styles.pressed,
              ]}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.confirmButtonText}>{confirmLabel}</Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(11, 19, 33, 0.54)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    maxWidth: 354,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#EDF0F4",
    borderRadius: 20,
    padding: spacing.lg,
    gap: 20,
    shadowColor: "#0B1321",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.24,
    shadowRadius: 36,
    elevation: 16,
  },
  headerContent: {
    gap: 12,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeDanger: {
    backgroundColor: "#FEECEC",
  },
  iconBadgePrimary: {
    backgroundColor: "#F1F5F9",
  },
  textBlock: {
    gap: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 28,
    color: "#111827",
  },
  description: {
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 21,
    color: "#4B5563",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#D7DFE7",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    color: colors.primary,
  },
  confirmButton: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonDanger: {
    backgroundColor: "#B91C1C",
  },
  confirmButtonPrimary: {
    backgroundColor: colors.primary,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    color: colors.white,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.85,
  },
});
