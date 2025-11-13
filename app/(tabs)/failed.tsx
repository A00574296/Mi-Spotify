import { View, Text } from "react-native";

export default function Failed() {
  return (
    <View style={{ flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" }}>
      <Text style={{ color: "#fff", fontSize: 18 }}>❌ No se pudo cargar la canción</Text>
    </View>
  );
}
