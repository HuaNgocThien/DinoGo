import { Tabs } from "expo-router";

export default function UserTabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Khám phá" }} />
      <Tabs.Screen name="bookings" options={{ title: "Đơn của tôi" }} />
      <Tabs.Screen
        name="profile"
        options={{ title: "Tài khoản", headerShown: false }}
      />
    </Tabs>
  );
}
