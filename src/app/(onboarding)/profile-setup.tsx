import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { TextInputInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { Redirect, useRouter, type Href } from "expo-router";
import { useTheme } from "@/theme";
import { FormField } from "@/components/ui/FormField";
import {
  FACULTY_ABBREVIATIONS,
  FACULTY_OPTIONS,
  LEVEL_OPTIONS,
  SEMESTER_OPTIONS,
  type Faculty,
} from "@/features/profile/academicOptions";
import type { Level, Semester, AcademicSession } from "@/features/profile/student";
import {
  createCourseFromInput,
  saveProfileSetupPrototype,
  validateCourseInput,
  type Course,
  type CourseFieldErrors,
  type ProfileSetupFieldErrors,
} from "@/features/profile/profile-setup";
import { useStudent } from "@/features/profile/StudentContext";

type NoticeKind = "info" | "error" | "success";
interface Notice {
  kind: NoticeKind;
  message: string;
}

export default function ProfileSetupScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { isHydrated, isAuthenticated, profile, saveAcademicProfile } = useStudent();

  const [faculty, setFaculty] = useState<Faculty | null>(null);
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState<Level | null>(null);
  const [academicSession, setAcademicSession] = useState("");
  const [semester, setSemester] = useState<Semester | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  const [courseCode, setCourseCode] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseUnits, setCourseUnits] = useState("");
  const [courseErrors, setCourseErrors] = useState<CourseFieldErrors>({});

  const [profileErrors, setProfileErrors] = useState<ProfileSetupFieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const courseTitleRef = useRef<TextInputInstance>(null);
  const courseUnitsRef = useRef<TextInputInstance>(null);

  const clearProfileError = (field: keyof ProfileSetupFieldErrors) => {
    setProfileErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const clearCourseError = (field: keyof CourseFieldErrors) => {
    setCourseErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleAddCourse = () => {
    const input = { code: courseCode, title: courseTitle, units: courseUnits };
    const errors = validateCourseInput(input, courses);

    if (Object.keys(errors).length > 0) {
      setCourseErrors(errors);
      return;
    }

    const course = createCourseFromInput(input);
    setCourses((prev) => [...prev, course]);
    setCourseCode("");
    setCourseTitle("");
    setCourseUnits("");
    setCourseErrors({});
    clearProfileError("courses");
  };

  const handleRemoveCourse = (id: string) => {
    setCourses((prev) => prev.filter((course) => course.id !== id));
    clearProfileError("courses");
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setNotice(null);
    setIsSubmitting(true);

    try {
      const result = await saveProfileSetupPrototype({
        faculty,
        department,
        level,
        academicSession,
        semester,
        courses,
      });

      if (!result.ok && result.code === "VALIDATION_ERROR") {
        setProfileErrors(result.fieldErrors);
        setIsSubmitting(false);
        return;
      }

      if (faculty && level && semester) {
        saveAcademicProfile(
          {
            faculty,
            department: department.trim(),
            level,
            academicSession: academicSession.trim() as AcademicSession,
            semester,
          },
          courses
        );
        router.replace("/(student)");
      }
    } catch {
      setNotice({
        kind: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalUnits = courses.reduce((sum, c) => sum + c.units, 0);

  if (!isHydrated) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }
  if (!isAuthenticated) return <Redirect href={"/login" as Href} />;
  if (profile) return <Redirect href="/(student)" />;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { padding: spacing.lg, paddingBottom: spacing["3xl"] },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrapper}>
            <View style={{ marginBottom: spacing.xl }}>
              <View
                style={[
                  styles.eyebrow,
                  {
                    backgroundColor: `${colors.primary}15`,
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.xs,
                    borderRadius: radius.pill,
                    alignSelf: "flex-start",
                    marginBottom: spacing.sm,
                  },
                ]}
              >
                <Text style={[typography.small, { color: colors.primary }]}>
                  ONBOARDING
                </Text>
              </View>
              <Text style={[typography.h1, { color: colors.text }]}>
                Academic profile
              </Text>
              <Text
                style={[
                  typography.body,
                  { color: colors.textMuted, marginTop: spacing.xs },
                ]}
              >
                Set up your programme and add the courses you are currently
                registered for.
              </Text>
            </View>

            {notice ? (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderColor:
                    notice.kind === "error"
                      ? colors.danger
                      : notice.kind === "success"
                      ? colors.success
                      : colors.border,
                  borderWidth: 1,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  marginBottom: spacing.lg,
                }}
              >
                <Text
                  style={[
                    typography.small,
                    {
                      color:
                        notice.kind === "error"
                          ? colors.danger
                          : notice.kind === "success"
                          ? colors.success
                          : colors.text,
                    },
                  ]}
                >
                  {notice.message}
                </Text>
              </View>
            ) : null}

            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  padding: spacing.lg,
                  marginBottom: spacing.xl,
                },
              ]}
            >
              <View style={[styles.sectionHeader, { marginBottom: spacing.lg }]}>
                <View
                  style={[
                    styles.sectionIcon,
                    {
                      backgroundColor: `${colors.primary}15`,
                      borderRadius: radius.sm,
                    },
                  ]}
                >
                  <Feather name="award" size={18} color={colors.primary} />
                </View>
                <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    Programme details
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    Select your faculty, level and current semester.
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  typography.small,
                  { color: colors.text, marginBottom: spacing.xs },
                ]}
              >
                Faculty
              </Text>
              <View style={{ gap: spacing.xs, marginBottom: spacing.md }}>
                {FACULTY_OPTIONS.map((f) => {
                  const selected = f === faculty;
                  return (
                    <Pressable
                      key={f}
                      onPress={() => {
                        setFaculty(f);
                        clearProfileError("faculty");
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        padding: spacing.md,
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
                          width: 36,
                          height: 36,
                          borderRadius: radius.sm,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: selected
                            ? colors.primary
                            : colors.surface,
                          marginRight: spacing.sm,
                        }}
                      >
                        <Text
                          style={[
                            typography.small,
                            {
                              color: selected ? "#FFFFFF" : colors.textMuted,
                              fontWeight: "700",
                            },
                          ]}
                        >
                          {FACULTY_ABBREVIATIONS[f]}
                        </Text>
                      </View>
                      <Text
                        style={[
                          typography.bodyStrong,
                          { color: colors.text, flex: 1 },
                        ]}
                      >
                        {f}
                      </Text>
                      <Feather
                        name={selected ? "check-circle" : "circle"}
                        size={18}
                        color={selected ? colors.primary : colors.border}
                      />
                    </Pressable>
                  );
                })}
              </View>
              {profileErrors.faculty ? (
                <Text
                  style={[
                    typography.small,
                    { color: colors.danger, marginBottom: spacing.md },
                  ]}
                >
                  {profileErrors.faculty}
                </Text>
              ) : null}

              <FormField
                label="Department"
                placeholder="e.g. Computer Science"
                value={department}
                onChangeText={(text) => {
                  setDepartment(text);
                  clearProfileError("department");
                }}
                error={profileErrors.department}
                autoCapitalize="words"
              />

              <Text
                style={[
                  typography.small,
                  { color: colors.text, marginBottom: spacing.xs },
                ]}
              >
                Level
              </Text>
              <View
                style={[
                  styles.levelRow,
                  { gap: spacing.xs, marginBottom: spacing.md },
                ]}
              >
                {LEVEL_OPTIONS.map((l) => {
                  const selected = l === level;
                  return (
                    <Pressable
                      key={l}
                      onPress={() => {
                        setLevel(l);
                        clearProfileError("level");
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={{
                        flex: 1,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.md,
                        alignItems: "center",
                        borderWidth: 1,
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected
                          ? colors.primary
                          : colors.background,
                      }}
                    >
                      <Text
                        style={[
                          typography.bodyStrong,
                          { color: selected ? "#FFFFFF" : colors.text },
                        ]}
                      >
                        {l}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {profileErrors.level ? (
                <Text
                  style={[
                    typography.small,
                    { color: colors.danger, marginBottom: spacing.md },
                  ]}
                >
                  {profileErrors.level}
                </Text>
              ) : null}

              <FormField
                label="Academic session"
                placeholder="e.g. 2025/2026"
                value={academicSession}
                onChangeText={(text) => {
                  setAcademicSession(text);
                  clearProfileError("academicSession");
                }}
                error={profileErrors.academicSession}
                autoCapitalize="none"
                keyboardType="numbers-and-punctuation"
              />

              <Text
                style={[
                  typography.small,
                  { color: colors.text, marginBottom: spacing.xs },
                ]}
              >
                Semester
              </Text>
              <View style={[styles.semesterRow, { gap: spacing.sm }]}>
                {SEMESTER_OPTIONS.map((s) => {
                  const selected = s === semester;
                  return (
                    <Pressable
                      key={s}
                      onPress={() => {
                        setSemester(s);
                        clearProfileError("semester");
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={{
                        flex: 1,
                        paddingVertical: spacing.sm,
                        paddingHorizontal: spacing.md,
                        borderRadius: radius.md,
                        alignItems: "center",
                        borderWidth: 1,
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected
                          ? colors.primary
                          : colors.background,
                      }}
                    >
                      <Text
                        style={[
                          typography.small,
                          { color: selected ? "#FFFFFF" : colors.text },
                        ]}
                      >
                        {s === "first" ? "First Semester" : "Second Semester"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {profileErrors.semester ? (
                <Text
                  style={[
                    typography.small,
                    { color: colors.danger, marginTop: spacing.xs },
                  ]}
                >
                  {profileErrors.semester}
                </Text>
              ) : null}
            </View>

            <View
              style={[
                styles.sectionCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  padding: spacing.lg,
                  marginBottom: spacing.xl,
                },
              ]}
            >
              <View style={[styles.sectionHeader, { marginBottom: spacing.md }]}>
                <View
                  style={[
                    styles.sectionIcon,
                    {
                      backgroundColor: `${colors.primary}15`,
                      borderRadius: radius.sm,
                    },
                  ]}
                >
                  <Feather name="book-open" size={18} color={colors.primary} />
                </View>
                <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    Registered courses
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    Add only the courses you are actually registered for.
                  </Text>
                </View>
                <View
                  style={{
                    paddingHorizontal: spacing.sm,
                    paddingVertical: 2,
                    borderRadius: radius.pill,
                    backgroundColor: `${colors.primary}15`,
                  }}
                >
                  <Text style={[typography.small, { color: colors.primary }]}>
                    {courses.length}
                  </Text>
                </View>
              </View>

              <View
                style={{
                  backgroundColor: colors.background,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  marginBottom: spacing.md,
                }}
              >
                <View style={{ flexDirection: "row", gap: spacing.sm }}>
                  <View style={{ flex: 1.4 }}>
                    <FormField
                      label="Course code"
                      placeholder="COS 101"
                      value={courseCode}
                      onChangeText={(text) => {
                        setCourseCode(text);
                        clearCourseError("code");
                      }}
                      error={courseErrors.code}
                      autoCapitalize="characters"
                      autoCorrect={false}
                      returnKeyType="next"
                      onSubmitEditing={() => courseTitleRef.current?.focus()}
                    />
                  </View>
                  <View style={{ flex: 0.8 }}>
                    <FormField
                      ref={courseUnitsRef}
                      label="Units"
                      placeholder="3"
                      value={courseUnits}
                      onChangeText={(text) => {
                        setCourseUnits(text);
                        clearCourseError("units");
                      }}
                      error={courseErrors.units}
                      keyboardType="numeric"
                      returnKeyType="done"
                      onSubmitEditing={handleAddCourse}
                    />
                  </View>
                </View>

                <FormField
                  ref={courseTitleRef}
                  label="Course title"
                  placeholder="Introduction to Computing"
                  value={courseTitle}
                  onChangeText={(text) => {
                    setCourseTitle(text);
                    clearCourseError("title");
                  }}
                  error={courseErrors.title}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => courseUnitsRef.current?.focus()}
                />

                <Pressable
                  onPress={handleAddCourse}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: colors.primary,
                    backgroundColor: pressed ? `${colors.primary}15` : "transparent",
                    borderRadius: radius.md,
                    paddingVertical: spacing.sm,
                    gap: spacing.xs,
                  })}
                >
                  <Feather name="plus" size={16} color={colors.primary} />
                  <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                    Add course
                  </Text>
                </Pressable>
              </View>

              {profileErrors.courses ? (
                <Text
                  style={[
                    typography.small,
                    { color: colors.danger, marginBottom: spacing.sm },
                  ]}
                >
                  {profileErrors.courses}
                </Text>
              ) : null}

              {courses.length === 0 ? (
                <View
                  style={{
                    alignItems: "center",
                    paddingVertical: spacing.xl,
                    paddingHorizontal: spacing.md,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderStyle: "dashed",
                    borderColor: colors.border,
                  }}
                >
                  <Feather name="book" size={26} color={colors.textMuted} />
                  <Text
                    style={[
                      typography.bodyStrong,
                      { color: colors.text, marginTop: spacing.sm },
                    ]}
                  >
                    No courses added yet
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
                    Your registered courses will appear here. No sample courses
                    are pre-filled.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: spacing.sm }}>
                  {courses.map((course) => (
                    <View
                      key={course.id}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        borderWidth: 1,
                        borderRadius: radius.md,
                        padding: spacing.md,
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: `${colors.primary}15`,
                          paddingHorizontal: spacing.sm,
                          paddingVertical: spacing.xs,
                          borderRadius: radius.sm,
                          marginRight: spacing.sm,
                        }}
                      >
                        <Text
                          style={[
                            typography.small,
                            { color: colors.primary, fontWeight: "700" },
                          ]}
                        >
                          {course.code}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[typography.bodyStrong, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {course.title}
                        </Text>
                        <Text
                          style={[
                            typography.caption,
                            { color: colors.textMuted, marginTop: 2 },
                          ]}
                        >
                          {course.units} unit{course.units === 1 ? "" : "s"}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleRemoveCourse(course.id)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${course.code}`}
                        style={{ padding: spacing.xs }}
                      >
                        <Feather name="trash-2" size={18} color={colors.danger} />
                      </Pressable>
                    </View>
                  ))}
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      paddingTop: spacing.xs,
                    }}
                  >
                    <Text style={[typography.caption, { color: colors.textMuted }]}>
                      Total courses: {courses.length}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]}>
                      Total units: {totalUnits}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              style={({ pressed }) => ({
                borderRadius: radius.md,
                overflow: "hidden",
                opacity: isSubmitting ? 0.7 : pressed ? 0.9 : 1,
              })}
            >
              <LinearGradient
                colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  paddingVertical: spacing.md,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: spacing.xs,
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={[typography.bodyStrong, { color: "#FFFFFF" }]}>
                      Save academic profile
                    </Text>
                    <Feather name="arrow-right" size={18} color="#FFFFFF" />
                  </>
                )}
              </LinearGradient>
            </Pressable>

            <Text
              style={[
                typography.small,
                {
                  color: colors.textMuted,
                  textAlign: "center",
                  marginTop: spacing.lg,
                },
              ]}
            >
              Prototype build: your profile and courses are not connected to a
              backend yet and nothing is saved on this device.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  contentWrapper: { width: "100%", maxWidth: 480, alignSelf: "center" },
  eyebrow: {},
  sectionCard: { borderWidth: 1 },
  sectionHeader: { flexDirection: "row", alignItems: "center" },
  sectionIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  levelRow: { flexDirection: "row" },
  semesterRow: { flexDirection: "row" },
});