import React, { useMemo } from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/theme";
import type { StudyTask } from "../types";
import { TaskCard } from "./TaskCard";
import { EmptyState } from "./EmptyState";

interface WeeklyViewProps {
  tasks: StudyTask[];
  weekStart: string; // YYYY-MM-DD (Monday)
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function WeeklyView({
  tasks,
  weekStart,
  onToggleComplete,
  onDelete,
}: WeeklyViewProps) {
  const { colors, spacing, typography } = useTheme();

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [weekStart]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, StudyTask[]>();
    for (const day of days) map.set(day, []);
    for (const t of tasks) {
      if (t.status === "cancelled") continue;
      if (map.has(t.scheduledDate)) map.get(t.scheduledDate)!.push(t);
    }
    return map;
  }, [tasks, days]);

  const hasAnyTask = useMemo(
    () => days.some((d) => (tasksByDay.get(d) ?? []).length > 0),
    [days, tasksByDay]
  );

  if (!hasAnyTask) {
    return (
      <EmptyState
        title="No tasks this week"
        subtitle="Add a study task to plan your week."
        icon="calendar"
      />
    );
  }

  return (
    <View>
      {days.map((day) => {
        const dayTasks = tasksByDay.get(day) ?? [];
        if (dayTasks.length === 0) return null;

        return (
          <View key={day} style={{ marginBottom: spacing.lg }}>
            <Text
              style={[
                typography.small,
                { color: colors.textMuted, marginBottom: spacing.sm },
              ]}
            >
              {formatDayLabel(day)}
            </Text>
            {dayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
              />
            ))}
          </View>
        );
      })}
    </View>
  );
}