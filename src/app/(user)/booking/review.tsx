import { StyleSheet, Text, View } from "react-native";

export default function BookingReviewScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kiểm tra & Xác nhận đặt xe</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "600" },
});
