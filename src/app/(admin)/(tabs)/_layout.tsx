import { Tabs } from "expo-router";

export const unstable_settings = {
  initialRouteName: "dashboard",
};

export default function AdminTabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="dashboard" options={{ title: "Tổng quan" }} />
      <Tabs.Screen name="cars" options={{ title: "Đội xe" }} />
      <Tabs.Screen name="bookings" options={{ title: "Đơn thuê" }} />
    </Tabs>
  );
}
