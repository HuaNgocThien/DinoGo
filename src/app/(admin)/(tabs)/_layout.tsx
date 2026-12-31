import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { colors } from "../../../constants/theme";

export const unstable_settings = {
  initialRouteName: "dashboard",
};

export default function AdminTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9CA3AF",
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Tổng quan",
          headerShown: false,
          tabBarIcon: ({ focused, size }) => (
            <Feather
              name="grid"
              size={size}
              color={focused ? colors.primary : "#9CA3AF"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cars"
        options={{
          title: "Quản lý xe",
          headerShown: false,
          tabBarIcon: ({ focused, size }) => (
            <Feather
              name="truck"
              size={size}
              color={focused ? colors.primary : "#9CA3AF"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: "Đặt chỗ",
          tabBarIcon: ({ focused, size }) => (
            <Feather
              name="calendar"
              size={size}
              color={focused ? colors.primary : "#9CA3AF"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Tài khoản",
          headerShown: false,
          tabBarIcon: ({ focused, size }) => (
            <Feather
              name="user"
              size={size}
              color={focused ? colors.primary : "#9CA3AF"}
            />
          ),
        }}
      />
    </Tabs>
  );
}
