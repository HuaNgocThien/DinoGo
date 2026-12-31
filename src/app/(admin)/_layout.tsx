import { Stack } from "expo-router";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

export default function AdminLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="cars/new" options={{ headerShown: false }} />
      <Stack.Screen name="cars/[id]/edit" options={{ headerShown: false }} />
    </Stack>
  );
}
