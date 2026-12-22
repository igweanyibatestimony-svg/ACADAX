import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";
import type { StudyTask } from "../types";

interface TaskCardProps {
  task: StudyTask;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

function todayStr(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TaskCard({ task, onToggleComplete, onDelete }: TaskCardProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const priorityColor =
    task.priority === "high"
      ? colors.danger
      : task.priority === "medium"
      ? colors.warning
      : colors.textMuted;

  const isCompleted = task.status === "completed";
  const isCancelled = task.status === "cancelled";
  const isOverdue =
    task.status === "pending" && task.scheduledDate < todayStr();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: isOverdue ? `${colors.danger}55` : colors.border,
        borderWidth: 1,
        borderRadius: radius.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        opacity: isCancelled ? 0.6 : 1,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Pressable
          onPress={() => onToggleComplete(task.id)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            isCompleted ? "Mark task pending" : "Mark task complete"
          }
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            borderWidth: 2,
            borderColor: isCompleted ? colors.success : colors.border,
            backgroundColor: isCompleted ? colors.success : "transparent",
            alignItems: "center",
            justifyContent: "center",
            marginRight: spacing.sm,
          }}
        >
          {isCompleted ? (
            <Feather name="check" size={12} color="#FFFFFF" />
          ) : null}
        </Pressable>

        <View
          style={{
            paddingHorizontal: spacing.sm,
            paddingVertical: 2,
            borderRadius: radius.sm,
            backgroundColor: `${colors.primary}15`,
            marginRight: spacing.sm,
          }}
        >
          <Text
            style={[
              typography.small,
              { color: colors.primary, fontWeight: "700" },
            ]}
          >
            {task.courseCode}
          </Text>
        </View>

        <Text
          style={[
            typography.bodyStrong,
            {
              color: isCompleted ? colors.textMuted : colors.text,
              flex: 1,
              textDecorationLine: isCompleted ? "line-through" : "none",
              textDecorationColor: colors.textMuted,
            },
          ]}
          numberOfLines={1}
        >
          {task.title}
        </Text>

        {!confirmDelete ? (
          <Pressable
            onPress={() => setConfirmDelete(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Delete task"
            style={{ marginLeft: spacing.sm }}
          >
            <Feather name="trash-2" size={16} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      {confirmDelete ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            marginTop: spacing.sm,
            paddingTop: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <Text style={[typography.small, { color: colors.text, flex: 1 }]}>
            Delete this task?
          </Text>
          <Pressable
            onPress={() => setConfirmDelete(false)}
            style={{
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
              borderRadius: radius.sm,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={[typography.small, { color: colors.textMuted }]}>
              Cancel
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              onDelete(task.id);
              setConfirmDelete(false);
            }}
            style={{
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
              borderRadius: radius.sm,
              backgroundColor: colors.danger,
            }}
          >
            <Text style={[typography.small, { color: "#FFFFFF", fontWeight: "600" }]}>
              Delete
            </Text>
          </Pressable>
        </View>
      ) : null}

      {task.description ? (
        <Text
          style={[
            typography.caption,
            {
              color: colors.textMuted,
              marginTop: spacing.xs,
              marginLeft: 30,
              textDecorationLine: isCompleted ? "line-through" : "none",
            },
          ]}
        >
          {task.description}
        </Text>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
          marginTop: spacing.sm,
          marginLeft: 30,
          flexWrap: "wrap",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Feather
            name="calendar"
            size={12}
            color={isOverdue ? colors.danger : colors.textMuted}
          />
          <Text
            style={[
              typography.small,
              { color: isOverdue ? colors.danger : colors.textMuted },
            ]}
          >
            {task.scheduledDate}
          </Text>
        </View>

        {task.startTime ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Feather name="clock" size={12} color={colors.textMuted} />
            <Text style={[typography.small, { color: colors.textMuted }]}>
              {task.startTime}
            </Text>
          </View>
        ) : null}

        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: priorityColor,
          }}
        />
        <Text style={[typography.small, { color: colors.textMuted }]}>
          {task.priority}
        </Text>

        {isOverdue ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: spacing.xs,
              paddingVertical: 1,
              borderRadius: radius.sm,
              backgroundColor: `${colors.danger}15`,
            }}
          >
            <Feather name="alert-triangle" size={10} color={colors.danger} />
            <Text
              style={[
                typography.small,
                { color: colors.danger, fontWeight: "600" },
              ]}
            >
              Overdue
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}