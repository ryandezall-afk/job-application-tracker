import { StyleSheet, Text, View } from "react-native";

export default function ApplicationFormRoute() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Application Form (coming in Step 4)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  text: {
    fontSize: 15,
    color: "#475569",
  },
});
