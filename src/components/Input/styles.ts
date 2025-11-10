import { colors, fontFamily } from "@/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 10,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    color: colors.gray[600],
  },
  input: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    color: colors.black,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[400],
  },
});
