import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";
import { FormField } from "@/components/ui/FormField";
import type { Course } from "@/features/profile/profile-setup";
import type { StudyTaskPriority, StudyTask } from "../types";
import {
  validateStudyTaskInput,
  hasErrors,
  type StudyTaskFieldErrors,
} from "../validation";
import { CalendarPicker } from "./CalendarPicker";

interface TaskFormProps {
  courses: Course[];
  existingTasks: StudyTask[];
  onSubmit: (input: {
    courseId: string;
    courseCode: string;
    title: string;
    description?: string;
    scheduledDate: string;
    startTime?: string;
    durationMinutes?: number;
    priority: StudyTaskPriority;
  }) => void;
  onCancel: () => void;
}

const PRIORITIES: StudyTaskPriority[] = ["low", "medium", "high"];

export function TaskForm({
  courses,
  existingTasks,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const { colors, spacing, radius, typography } = useTheme();

  const [courseId, setCourseId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("");
  const [priority, setPriority] = useState<StudyTaskPriority>("medium");
  const [errors, setErrors] = useState<StudyTaskFieldErrors>({});

  const selectedCourse = courses.find((c) => c.id === courseId);

  const handleSubmit = () => {
    const durationNum = duration.trim()
      ? /^\\d+$/.test(duration.trim())
        ? Number(duration.trim())
        : Number.NaN
      : undefined;

    const input = {
      courseId,
      courseCode: selectedCourse?.code ?? "",
      title,
      description: description.trim() || undefined,
      scheduledDate: scheduledDate.trim(),
      startTime: startTime.trim() || undefined,
      durationMinutes: durationNum,
      priority,
    };

    const validation = validateStudyTaskInput(input, existingTasks);
    if (hasErrors(validation)) {
      setErrors(validation);
      return;
    }

    onSubmit(input);
  };

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: radius.lg,
        padding: spacing.lg,
        marginBottom: spacing.lg,
      }}
    >
      <Text
        style={[
          typography.h3,
          { color: colors.text, marginBottom: spacing.md },
        ]}
      >
        New study task
      </Text>

      {/* Course picker */}
      <Text
        style={[
          typography.small,
          { color: colors.text, marginBottom: spacing.xs },
        ]}
      >
        Course
      </Text>
      <View style={{ gap: spacing.xs, marginBottom: spacing.md }}>
        {courses.map((c) => {
          const selected = c.id === courseId;
          return (
            <Pressable
              key={c.id}
              onPress={() => {
                setCourseId(c.id);
                setErrors((p) => ({ ...p, courseId: undefined }));
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: spacing.sm,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: selected
                  ? `${colors.primary}12`
                  : colors.background,
              }}
            >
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
                  {c.code}
                </Text>
              </View>
              <Text
                style={[typography.body, { color: colors.text, flex: 1 }]}
                numberOfLines={1}
              >
                {c.title}
              </Text>
              <Feather
                name={selected ? "check-circle" : "circle"}
                size={16}
                color={selected ? colors.primary : colors.border}
              />
            </Pressable>
          );
        })}
      </View>
      {errors.courseId ? (
        <Text
          style={[
            typography.small,
            { color: colors.danger, marginBottom: spacing.md },
          ]}
        >
          {errors.courseId}
        </Text>
      ) : null}

      <FormField
        label="Task title"
        placeholder="e.g. Revise Chapter 3"
        value={title}
        onChangeText={(t) => {
          setTitle(t);
          setErrors((p) => ({ ...p, title: undefined }));
        }}
        error={errors.title}
      />

      <FormField
        label="Description (optional)"
        placeholder="Add notes"
        value={description}
        onChangeText={setDescription}
      />

      {/* Date with calendar picker */}
      <Text
        style={[
          typography.small,
          { color: colors.text, marginBottom: spacing.xs },
        ]}
      >
        Date
      </Text>
      <Pressable
        onPress={() => setShowCalendar((s) => !s)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: colors.background,
          borderColor: errors.scheduledDate ? colors.danger : colors.border,
          borderWidth: 1,
          borderRadius: radius.md,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.md,
          marginBottom: spacing.xs,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <Feather name="calendar" size={16} color={colors.textMuted} />
          <Text
            style={[
              typography.body,
              { color: scheduledDate ? colors.text : colors.textMuted },
            ]}
          >
            {scheduledDate || "Select a date"}
          </Text>
        </View>
        <Feather
          name={showCalendar ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.textMuted}
        />
      </Pressable>
      {errors.scheduledDate ? (
        <Text
          style={[
            typography.small,
            { color: colors.danger, marginBottom: spacing.md },
          ]}
        >
          {errors.scheduledDate}
        </Text>
      ) : null}

      {showCalendar ? (
        <View style={{ marginBottom: spacing.md }}>
          <CalendarPicker
            value={scheduledDate}
            onChange={(date) => {
              setScheduledDate(date);
              setErrors((p) => ({ ...p, scheduledDate: undefined }));
              setShowCalendar(false);
            }}
          />
        </View>
      ) : null}

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <FormField
            label="Start time (optional)"
            placeholder="HH:mm"
            value={startTime}
            onChangeText={(t) => {
              setStartTime(t);
              setErrors((p) => ({ ...p, startTime: undefined }));
            }}
            error={errors.startTime}
            autoCapitalize="none"
          />
        </View>
        <View style={{ flex: 1 }}>
          <FormField
            label="Duration (min)"
            placeholder="30"
            value={duration}
            onChangeText={(t) => {
              setDuration(t);
              setErrors((p) => ({ ...p, durationMinutes: undefined }));
            }}
            error={errors.durationMinutes}
            keyboardType="numeric"
          />
        </View>
      </View>

      {/* Priority */}
      <Text
        style={[
          typography.small,
          { color: colors.text, marginBottom: spacing.xs },
        ]}
      >
        Priority
      </Text>
      <View
        style={{
          flexDirection: "row",
          gap: spacing.sm,
          marginBottom: spacing.md,
        }}
      >
        {PRIORITIES.map((p) => {
          const selected = p === priority;
          return (
            <Pressable
              key={p}
              onPress={() => setPriority(p)}
              style={{
                flex: 1,
                paddingVertical: spacing.sm,
                alignItems: "center",
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: selected ? colors.primary : colors.background,
              }}
            >
              <Text
                style={[
                  typography.small,
                  {
                    color: selected ? "#FFFFFF" : colors.text,
                    fontWeight: "600",
                  },
                ]}
              >
                {p}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Pressable
          onPress={onCancel}
          style={{
            flex: 1,
            paddingVertical: spacing.md,
            alignItems: "center",
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={[typography.bodyStrong, { color: colors.textMuted }]}>
            Cancel
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSubmit}
          style={{
            flex: 2,
            paddingVertical: spacing.md,
            alignItems: "center",
            borderRadius: radius.md,
            backgroundColor: colors.primary,
          }}
        >
          <Text style={[typography.bodyStrong, { color: "#FFFFFF" }]}>
            Save task
          </Text>
        </Pressable>
      </View>
    </View>
  );
}