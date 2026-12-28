import { StyleSheet, Text, View } from "react-native";

export default function AdminNewCarScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Thêm xe mới</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "600" },
});
