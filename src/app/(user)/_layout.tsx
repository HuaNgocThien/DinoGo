import { Stack } from "expo-router";
import { useAuthStore } from "../../stores/useAuthStore";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

export default function UserLayout() {
  const user = useAuthStore((s) => s.user);
  const isUser = user?.role === "user";

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="cars/[id]" options={{ title: "Chi tiết xe" }} />

      <Stack.Protected guard={isUser}>
        <Stack.Screen
          name="profile/info"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="profile/edit"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="booking/select-date"
          options={{ title: "Chọn ngày thuê" }}
        />
        <Stack.Screen
          name="booking/review"
          options={{ title: "Xác nhận đặt xe" }}
        />
        <Stack.Screen
          name="booking/success"
          options={{ title: "Đặt xe thành công", headerBackVisible: false }}
        />
        <Stack.Screen
          name="booking/[id]"
          options={{ title: "Chi tiết đơn thuê" }}
        />
      </Stack.Protected>
    </Stack>
  );
}
