import React from "react";
import { Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";

export interface PasswordToggleProps {
  visible: boolean;
  onPress: () => void;
  fieldLabel: string;
}

export function PasswordToggle({
  visible,
  onPress,
  fieldLabel,
}: PasswordToggleProps) {
  const { colors, spacing } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`${visible ? "Hide" : "Show"} ${fieldLabel}`}
      style={{ padding: spacing.xs }}
    >
      <Feather
        name={visible ? "eye-off" : "eye"}
        size={20}
        color={colors.textMuted}
      />
    </Pressable>
  );
}