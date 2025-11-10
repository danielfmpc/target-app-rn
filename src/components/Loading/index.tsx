import { colors } from "@/theme/colors";
import { ActivityIndicator, Text, View } from "react-native";
import { styles } from "./styles";

export function Loading() {
  return (
    <ActivityIndicator color={colors.blue[500]} style={styles.container} />
  );
}
