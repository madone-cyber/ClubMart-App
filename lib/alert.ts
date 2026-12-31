import { Alert, AlertButton, Platform } from "react-native";

export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== "web") return Alert.alert(title, message, buttons);
  const text = [title, message].filter(Boolean).join("\n\n");
  if (!buttons || buttons.length < 2) {
    window.alert(text);
    buttons?.[0]?.onPress?.();
    return;
  }
  const cancel = buttons.find((b) => b.style === "cancel") ?? buttons[0];
  const ok = buttons.find((b) => b !== cancel)!;
  const choice = window.confirm(`${text}\n\nOK = ${ok.text}, Cancel = ${cancel.text}`) ? ok : cancel;
  choice.onPress?.();
}
