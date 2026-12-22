import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";
import { useStudent } from "@/features/profile/StudentContext";
import { useStudyPlanner } from "@/features/study-planner/StudyPlannerContext";
import { TaskCard } from "@/features/study-planner/components/TaskCard";
import { TaskForm } from "@/features/study-planner/components/TaskForm";
import { EmptyState } from "@/features/study-planner/components/EmptyState";
import { CourseRequiredNotice } from "@/features/study-planner/components/CourseRequiredNotice";
import { DailyView } from "@/features/study-planner/components/DailyView";
import { WeeklyView } from "@/features/study-planner/components/WeeklyView";
import { StatsBar } from "@/features/study-planner/components/StatsBar";

type ViewMode = "daily" | "weekly" | "all";

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getToday(): string {
  return toLocalDateString(new Date());
}

function getWeekStart(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toLocalDateString(d);
}

export default function PlannerScreen() {
  const { colors, spacing, typography, radius } = useTheme();
  const { courses } = useStudent();
  const {
    tasks,
    isHydrated,
    addTask,
    deleteTask,
    markCompleted,
    markPending,
  } = useStudyPlanner();

  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState<ViewMode>("daily");

  const today = useMemo(() => getToday(), []);
  const weekStart = useMemo(() => getWeekStart(today), [today]);

  const sortedAllTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.scheduledDate !== b.scheduledDate) {
        return a.scheduledDate < b.scheduledDate ? -1 : 1;
      }
      return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
    });
  }, [tasks]);

  const handleToggle = (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    if (task.status === "completed") markPending(id);
    else markCompleted(id);
  };

  const modes: { key: ViewMode; label: string }[] = [
    { key: "daily", label: "Today" },
    { key: "weekly", label: "Week" },
    { key: "all", label: "All" },
  ];

  if (!isHydrated) {
    return (
      <SafeAreaView
        style={[
          styles.safe,
          {
            backgroundColor: colors.background,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
        edges={["top"]}
      >
        <ActivityIndicator color={colors.primary} />
        <Text style={[typography.small, { color: colors.textMuted, marginTop: spacing.sm }]}>
          Loading your study plan…
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: spacing.lg,
          }}
        >
          <View>
            <Text style={[typography.h1, { color: colors.text }]}>Planner</Text>
            <Text
              style={[
                typography.body,
                { color: colors.textMuted, marginTop: spacing.xs },
              ]}
            >
              Plan study sessions around your courses.
            </Text>
          </View>
          <Pressable
            onPress={() => setShowForm((current) => !current)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
            accessibilityRole="button"
            accessibilityLabel="Add study task"
          >
            <Feather
              name={showForm ? "x" : "plus"}
              size={22}
              color="#FFFFFF"
            />
          </Pressable>
        </View>

        {courses.length === 0 ? (
          <View style={{ marginBottom: spacing.lg }}>
            <CourseRequiredNotice />
          </View>
        ) : null}

        <StatsBar tasks={tasks} />

        <View
          style={{
            flexDirection: "row",
            gap: spacing.xs,
            marginBottom: spacing.lg,
            backgroundColor: colors.surface,
            padding: spacing.xs,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          {modes.map((item) => {
            const selected = mode === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setMode(item.key)}
                style={{
                  flex: 1,
                  paddingVertical: spacing.sm,
                  alignItems: "center",
                  borderRadius: radius.sm,
                  backgroundColor: selected ? colors.primary : "transparent",
                }}
              >
                <Text
                  style={[
                    typography.small,
                    {
                      color: selected ? "#FFFFFF" : colors.textMuted,
                      fontWeight: "600",
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {showForm && courses.length > 0 ? (
          <TaskForm
            courses={courses}
            existingTasks={tasks}
            onSubmit={(input) => {
              addTask(input);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        ) : null}

        {mode === "daily" ? (
          <DailyView
            tasks={tasks}
            today={today}
            onToggleComplete={handleToggle}
            onDelete={deleteTask}
          />
        ) : mode === "weekly" ? (
          <WeeklyView
            tasks={tasks}
            weekStart={weekStart}
            onToggleComplete={handleToggle}
            onDelete={deleteTask}
          />
        ) : sortedAllTasks.filter((task) => task.status !== "cancelled").length === 0 ? (
          <EmptyState
            title="No study tasks yet"
            subtitle="Tap the + button to plan your first study session."
          />
        ) : (
          sortedAllTasks
            .filter((task) => task.status !== "cancelled")
            .map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggle}
                onDelete={deleteTask}
              />
            ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: 100 },
});
