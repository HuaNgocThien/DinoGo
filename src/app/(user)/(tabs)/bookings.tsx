import { StyleSheet, Text, View } from "react-native";

export default function UserBookingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đơn thuê của tôi</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "600" },
});
