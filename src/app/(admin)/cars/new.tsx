import { useState } from "react";
import { Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { CarForm, CarFormSubmitPayload } from "../../../components";
import { colors } from "../../../constants/theme";
import { useCreateCar } from "../../../hooks";
import { generateCarId, uploadCarImages } from "../../../services/carService";
import { getAuthErrorMessage } from "../../../utils/authErrorMessages";

export default function AdminNewCarScreen() {
  const router = useRouter();
  const createCarMutation = useCreateCar();
  const [submitPhase, setSubmitPhase] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async ({ values, imageItems }: CarFormSubmitPayload) => {
    if (submitPhase) return;
    setServerError(null);

    try {
      const carId = generateCarId();
      setSubmitPhase("Đang nén & tải ảnh lên...");
      const uploadedUrls = await uploadCarImages(imageItems, carId);

      setSubmitPhase("Đang lưu thông tin xe...");
      await createCarMutation.mutateAsync({
        predefinedId: carId,
        input: {
          ...values,
          images: uploadedUrls,
        },
      });

      Alert.alert("Thành công", "Đã thêm mẫu xe mới vào đội xe.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitPhase(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <CarForm
        title="Thêm xe mới"
        onBack={() => router.back()}
        submitLabel="Thêm xe mới"
        submittingText={submitPhase ?? "Đang xử lý..."}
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
});
