import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";

export function PasswordInput({ style, ...props }: TextInputProps) {
  const [visible, setVisible] = useState(false);
  const bottom = Number(StyleSheet.flatten(style)?.marginBottom ?? 0);

  return (
    <View style={{ alignSelf: "stretch" }}>
      <TextInput {...props} style={[style, { paddingRight: 48 }]} secureTextEntry={!visible} />
      <TouchableOpacity
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        onPress={() => setVisible(!visible)}
        style={{ position: "absolute", right: 0, top: 0, bottom, width: 48, alignItems: "center", justifyContent: "center" }}
      >
        <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color="#6b7280" />
      </TouchableOpacity>
    </View>
  );
}
