import React from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";

interface EmptyStateProps {
  title: string;
  subtitle: string;
  icon?: keyof typeof Feather.glyphMap;
}

export function EmptyState({
  title,
  subtitle,
  icon = "calendar",
}: EmptyStateProps) {
  const { colors, spacing, typography, radius } = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.md,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <Feather name={icon} size={28} color={colors.textMuted} />
      <Text
        style={[
          typography.bodyStrong,
          { color: colors.text, marginTop: spacing.sm },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          typography.caption,
          {
            color: colors.textMuted,
            textAlign: "center",
            marginTop: spacing.xs,
          },
        ]}
      >
        {subtitle}
      </Text>
    </View>
  );
}