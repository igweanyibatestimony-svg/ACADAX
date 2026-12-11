export interface ColorScheme {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryGradientStart: string;
  primaryGradientEnd: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
}

export const lightColors: ColorScheme = {
  background: "#F7F6FB",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  primary: "#6D3AE8",
  primaryGradientStart: "#7B4EFF",
  primaryGradientEnd: "#3A6FF7",
  text: "#0B0F1F",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export const darkColors: ColorScheme = {
  background: "#0B0F1F",
  surface: "#12172B",
  surfaceElevated: "#1A2140",
  primary: "#7B4EFF",
  primaryGradientStart: "#7B4EFF",
  primaryGradientEnd: "#3A6FF7",
  text: "#F7F6FB",
  textMuted: "#A1A7B8",
  border: "#232A44",
  success: "#4ADE80",
  warning: "#FBBF24",
  danger: "#F87171",
};
