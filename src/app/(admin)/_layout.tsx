import { Stack } from "expo-router";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

export default function AdminLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="cars/new" options={{ title: "Thêm xe mới" }} />
      <Stack.Screen
        name="cars/[id]/edit"
        options={{ title: "Chỉnh sửa thông tin xe" }}
      />
    </Stack>
  );
}
