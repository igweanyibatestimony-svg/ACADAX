import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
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

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function getWeekStart(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

export default function PlannerScreen() {
  const { colors, spacing, typography, radius } = useTheme();
  const { courses } = useStudent();
  const { tasks, addTask, deleteTask, markCompleted, markPending } =
    useStudyPlanner();

  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState<ViewMode>("daily");

  const today = useMemo(() => getToday(), []);
  const weekStart = useMemo(() => getWeekStart(today), [today]);

  const sortedAllTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.scheduledDate !== b.scheduledDate) {
        return a.scheduledDate < b.scheduledDate ? -1 : 1;
      }
      return a.createdAt < b.createdAt ? -1 : 1;
    });
  }, [tasks]);

  const handleToggle = (id: string) => {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    if (t.status === "completed") markPending(id);
    else markCompleted(id);
  };

  const MODES: { key: ViewMode; label: string }[] = [
    { key: "daily", label: "Today" },
    { key: "weekly", label: "Week" },
    { key: "all", label: "All" },
  ];

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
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
            onPress={() => setShowForm((s) => !s)}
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

        {/* No courses notice */}
        {courses.length === 0 ? (
          <View style={{ marginBottom: spacing.lg }}>
            <CourseRequiredNotice />
          </View>
        ) : null}

        {/* Stats */}
        <StatsBar tasks={tasks} />

        {/* View mode toggle */}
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
          {MODES.map((m) => {
            const selected = mode === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => setMode(m.key)}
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
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Task form */}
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

        {/* View content */}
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
        ) : (
          <>
            {sortedAllTasks.length === 0 ? (
              <EmptyState
                title="No study tasks yet"
                subtitle="Tap the + button to plan your first study session."
              />
            ) : (
              sortedAllTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggle}
                  onDelete={deleteTask}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: 100 },
});