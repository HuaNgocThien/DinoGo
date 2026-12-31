import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { colors } from "../../../constants/theme";

export default function UserTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9CA3AF",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Khám phá",
          headerShown: false,
          tabBarIcon: ({ focused, size }) => (
            <Feather
              name="compass"
              size={size}
              color={focused ? colors.primary : "#9CA3AF"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: "Đơn của tôi",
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
