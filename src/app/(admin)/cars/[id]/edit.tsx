import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { CarForm, CarFormSubmitPayload } from "../../../../components";
import { colors, spacing } from "../../../../constants/theme";
import { useCarDetail, useUpdateCar } from "../../../../hooks";
import { uploadCarImages } from "../../../../services/carService";
import { getAuthErrorMessage } from "../../../../utils/authErrorMessages";

export default function AdminEditCarScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: car, isLoading, isError, refetch } = useCarDetail(id);
  const updateCarMutation = useUpdateCar();

  const [submitPhase, setSubmitPhase] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async ({ values, imageItems }: CarFormSubmitPayload) => {
    if (!car || submitPhase) return;
    setServerError(null);

    try {
      setSubmitPhase("Đang xử lý hình ảnh...");
      const uploadedUrls = await uploadCarImages(imageItems, car.id);

      setSubmitPhase("Đang lưu thay đổi...");
      await updateCarMutation.mutateAsync({
        carId: car.id,
        input: {
          ...values,
          images: uploadedUrls,
        },
      });

      Alert.alert("Thành công", "Thông tin xe đã được cập nhật.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitPhase(null);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerBox} edges={["top", "bottom"]}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.stateSubtitle}>Đang tải thông tin xe...</Text>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centerBox} edges={["top", "bottom"]}>
        <StatusBar style="dark" />
        <Feather name="wifi-off" size={30} color={colors.danger} />
        <Text style={styles.stateTitle}>Không thể tải thông tin xe</Text>
        <Pressable
          onPress={() => void refetch()}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (!car) {
    return (
      <SafeAreaView style={styles.centerBox} edges={["top", "bottom"]}>
        <StatusBar style="dark" />
        <Feather name="alert-circle" size={30} color={colors.primary} />
        <Text style={styles.stateTitle}>Không tìm thấy xe</Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.retryButtonText}>Quay lại</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <CarForm
        title="Chỉnh sửa xe"
        onBack={() => router.back()}
        initialValues={{
          name: car.name,
          brand: car.brand,
          year: car.year ?? new Date().getFullYear(),
          branch: car.branch ?? "",
          category: car.category,
          seats: car.seats,
          transmission: car.transmission,
          fuelType: car.fuelType,
          plateNumber: car.plateNumber,
          pricePerDay: car.pricePerDay,
          images: car.images,
          description: car.description,
          status: car.status,
        }}
        submitLabel="Lưu thay đổi"
        submittingText={submitPhase ?? "Đang lưu..."}
        isSubmitting={Boolean(submitPhase)}
        serverError={serverError}
        onClearServerError={() => setServerError(null)}
        onSubmit={handleSubmit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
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
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  stateSubtitle: {
    fontSize: 13,
    color: "#6B7280",
  },
  retryButton: {
    marginTop: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
