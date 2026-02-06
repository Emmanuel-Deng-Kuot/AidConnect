import { StyleSheet } from "react-native";
import { COLORS } from "../utils/constants";

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  padding: {
    padding: 16,
  },
  marginBottom: {
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  spaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.darkGray,
  },
  subheaderText: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.darkGray,
  },
  bodyText: {
    fontSize: 16,
    color: COLORS.darkGray,
  },
  captionText: {
    fontSize: 12,
    color: COLORS.gray,
  },
});
