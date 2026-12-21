import React, { useMemo } from "react";
import { View } from "react-native";
import type { StudyTask } from "../types";
import { TaskCard } from "./TaskCard";
import { EmptyState } from "./EmptyState";

interface DailyViewProps {
  tasks: StudyTask[];
  today: string; // YYYY-MM-DD
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export function DailyView({
  tasks,
  today,
  onToggleComplete,
  onDelete,
}: DailyViewProps) {
  const todaysTasks = useMemo(() => {
    return tasks
      .filter((t) => t.scheduledDate === today && t.status !== "cancelled")
      .sort((a, b) => {
        // Sort by start time first (tasks with no time go to the end)
        if (a.startTime && b.startTime) {
          return a.startTime.localeCompare(b.startTime);
        }
        if (a.startTime && !b.startTime) return -1;
        if (!a.startTime && b.startTime) return 1;
        // Then by priority
        return (PRIORITY_ORDER[a.priority] ?? 99) - (PRIORITY_ORDER[b.priority] ?? 99);
      });
  }, [tasks, today]);

  if (todaysTasks.length === 0) {
    return (
      <EmptyState
        title="No tasks today"
        subtitle="Add a study task for today or pick another day."
        icon="calendar"
      />
    );
  }

  return (
    <View>
      {todaysTasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onDelete={onDelete}
        />
      ))}
    </View>
  );
}