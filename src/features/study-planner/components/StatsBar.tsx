import React, { useMemo } from "react";
import { View, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";
import type { StudyTask } from "../types";

interface StatsBarProps {
  tasks: StudyTask[];
}

export function StatsBar({ tasks }: StatsBarProps) {
  const { colors, spacing, radius, typography } = useTheme();

  const stats = useMemo(() => {
    const pending = tasks.filter((t) => t.status === "pending").length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const cancelled = tasks.filter((t) => t.status === "cancelled").length;
    return { pending, completed, cancelled };
  }, [tasks]);

  const total = stats.pending + stats.completed + stats.cancelled;

  if (total === 0) return null;

  return (
    <View
      style={{
        flexDirection: "row",
        gap: spacing.sm,
        marginBottom: spacing.lg,
      }}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.md,
          padding: spacing.md,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Feather name="clock" size={14} color={colors.warning} />
          <Text style={[typography.small, { color: colors.textMuted }]}>
            Pending
          </Text>
        </View>
        <Text style={[typography.h2, { color: colors.text, marginTop: spacing.xs }]}>
          {stats.pending}
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.md,
          padding: spacing.md,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Feather name="check-circle" size={14} color={colors.success} />
          <Text style={[typography.small, { color: colors.textMuted }]}>
            Completed
          </Text>
        </View>
        <Text style={[typography.h2, { color: colors.text, marginTop: spacing.xs }]}>
          {stats.completed}
        </Text>
      </View>
    </View>
  );
}