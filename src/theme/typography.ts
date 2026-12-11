import { Platform, TextStyle } from "react-native";

const fontFamily = Platform.select({
  ios: "System",
  android: "sans-serif",
  default: "System",
});

export const typography = {
  h1: {
    fontFamily,
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 34,
  } as TextStyle,
  h2: {
    fontFamily,
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
  } as TextStyle,
  h3: {
    fontFamily,
    fontSize: 18,
    fontWeight: "600",
    lineHeight: 24,
  } as TextStyle,
  body: {
    fontFamily,
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 22,
  } as TextStyle,
  bodyStrong: {
    fontFamily,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
  } as TextStyle,
  caption: {
    fontFamily,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 18,
  } as TextStyle,
  small: {
    fontFamily,
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
  } as TextStyle,
} as const;
