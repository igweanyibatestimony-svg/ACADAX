import React from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";

export function CourseRequiredNotice() {
  const { colors, spacing, typography, radius } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: spacing.sm,
        backgroundColor: `${colors.warning}12`,
        borderColor: `${colors.warning}40`,
        borderWidth: 1,
        borderRadius: radius.md,
        padding: spacing.md,
      }}
    >
      <Feather name="info" size={16} color={colors.warning} />
      <Text style={[typography.small, { color: colors.text, flex: 1 }]}>
        You need to add at least one registered course in your profile before you
        can plan study sessions.
      </Text>
    </View>
  );
}