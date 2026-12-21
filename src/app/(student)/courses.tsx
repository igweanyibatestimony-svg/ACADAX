import React, { useMemo, useRef, useState } from "react";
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
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useRouter, type Href } from "expo-router";
import { useTheme } from "@/theme";
import { FormField } from "@/components/ui/FormField";
import { useStudent } from "@/features/profile/StudentContext";
import {
  validateCourseInput,
  type Course,
  type CourseFieldErrors,
} from "@/features/profile/profile-setup";
import { getCatalogueSuggestionsForProfile } from "@/features/course-management/suggestions";
import type { CatalogueCourseEntry } from "@/features/course-management/catalogue/types";
import { EvidenceBadge } from "@/features/course-management/components/EvidenceBadge";

type NoticeKind = "info" | "error" | "success";
interface Notice {
  kind: NoticeKind;
  message: string;
}

interface EntryState {
  checked: boolean;
  title: string;
  units: string;
  editing: boolean;
}

export default function CoursesScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const {
    isHydrated,
    isAuthenticated,
    profile,
    courses,
    addCourse,
    updateCourse,
    removeCourse,
    confirmSuggestedCourses,
  } = useStudent();

  const [entryStates, setEntryStates] = useState<Record<string, EntryState>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [manualTitle, setManualTitle] = useState("");
  const [manualUnits, setManualUnits] = useState("");
  const [manualErrors, setManualErrors] = useState<CourseFieldErrors>({});
  const [editingRegisteredId, setEditingRegisteredId] = useState<string | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editUnits, setEditUnits] = useState("");
  const [editErrors, setEditErrors] = useState<CourseFieldErrors>({});
  const [isBusy, setIsBusy] = useState(false);

  const titleRef = useRef<TextInputInstance>(null);
  const unitsRef = useRef<TextInputInstance>(null);

  const suggestionResult = useMemo(() => {
    if (!profile) {
      return { datasetVersion: "", suggestions: [], coverageNote: null };
    }
    return getCatalogueSuggestionsForProfile(profile, courses);
  }, [profile, courses]);

  const suggestedEntries = suggestionResult.suggestions.filter(
    (s) => s.bucket === "suggested" && !s.alreadyRegistered
  );
  const facultyLeadEntries = suggestionResult.suggestions.filter(
    (s) => s.bucket === "faculty_leads" && !s.alreadyRegistered
  );

  const selectedCount = Object.values(entryStates).filter((s) => s.checked).length;

  if (!isHydrated) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }
  if (!isAuthenticated) return <Redirect href={"/login" as Href} />;
  if (!profile) return <Redirect href={"/profile-setup" as Href} />;

  const getEntryState = (entry: CatalogueCourseEntry): EntryState => {
    return (
      entryStates[entry.id] ?? {
        checked: false,
        title: entry.title ?? "",
        units: entry.units !== null ? String(entry.units) : "",
        editing: !entry.title || entry.units === null,
      }
    );
  };

  const toggleSuggestion = (entry: CatalogueCourseEntry) => {
    setEntryStates((prev) => {
      const current = prev[entry.id];
      if (!current) {
        return {
          ...prev,
          [entry.id]: {
            checked: true,
            title: entry.title ?? "",
            units: entry.units !== null ? String(entry.units) : "",
            editing: !entry.title || entry.units === null,
          },
        };
      }
      return {
        ...prev,
        [entry.id]: { ...current, checked: !current.checked },
      };
    });
  };

  const updateEntryField = (
    entryId: string,
    field: "title" | "units",
    value: string
  ) => {
    setEntryStates((prev) => {
      const current = prev[entryId];
      if (!current) return prev;
      return { ...prev, [entryId]: { ...current, [field]: value } };
    });
  };

  const handleConfirmSelected = () => {
    setNotice(null);
    const items = [];
    for (const [id, state] of Object.entries(entryStates)) {
      if (!state.checked) continue;
      const suggestion = suggestionResult.suggestions.find(
        (s) => s.entry.id === id
      );
      if (!suggestion) continue;
      const units = Number(state.units.trim());
      items.push({ entry: suggestion.entry, title: state.title, units });
    }
    if (items.length === 0) {
      setNotice({ kind: "info", message: "Select at least one course to confirm." });
      return;
    }
    const result = confirmSuggestedCourses(items);
    if (result.added.length === 0) {
      const firstSkip = result.skipped[0]?.message ?? "No courses were added.";
      setNotice({ kind: "error", message: firstSkip });
      return;
    }
    setEntryStates({});
    const skippedNote =
      result.skipped.length > 0 ? ` ${result.skipped.length} skipped.` : "";
    setNotice({
      kind: "success",
      message: `Added ${result.added.length} course${
        result.added.length === 1 ? "" : "s"
      } to your registered courses.${skippedNote}`,
    });
  };

  const handleManualAdd = () => {
    setNotice(null);
    const errors = validateCourseInput(
      { code: manualCode, title: manualTitle, units: manualUnits },
      courses
    );
    if (Object.keys(errors).length > 0) {
      setManualErrors(errors);
      return;
    }
    const result = addCourse({
      code: manualCode,
      title: manualTitle,
      units: manualUnits,
    });
    if (!result.ok) {
      setNotice({ kind: "error", message: result.message });
      return;
    }
    setManualCode("");
    setManualTitle("");
    setManualUnits("");
    setManualErrors({});
    setNotice({
      kind: "success",
      message: `Added ${result.course.code} to your registered courses.`,
    });
  };

  const startEditRegistered = (course: Course) => {
    setEditingRegisteredId(course.id);
    setEditCode(course.code);
    setEditTitle(course.title);
    setEditUnits(String(course.units));
    setEditErrors({});
    setNotice(null);
  };

  const cancelEditRegistered = () => {
    setEditingRegisteredId(null);
    setEditErrors({});
  };

  const saveEditRegistered = async () => {
    if (!editingRegisteredId) return;
    setIsBusy(true);
    const result = await updateCourse(editingRegisteredId, {
      code: editCode,
      title: editTitle,
      units: editUnits,
    });
    setIsBusy(false);
    if (!result.ok) {
      setEditErrors({ code: result.message });
      return;
    }
    setEditingRegisteredId(null);
    setNotice({ kind: "success", message: `${result.course.code} updated.` });
  };

  const handleRemoveRegistered = async (course: Course) => {
    setIsBusy(true);
    const result = await removeCourse(course.id);
    setIsBusy(false);
    if (!result.ok) {
      setNotice({
        kind: "error",
        message:
          result.code === "PLANNER_TASKS_EXIST"
            ? `Cannot remove ${course.code}: it is referenced by ${result.taskCount} Study Planner task${
                result.taskCount === 1 ? "" : "s"
              }.`
            : result.message,
      });
      return;
    }
    setNotice({ kind: "success", message: `${course.code} removed.` });
  };

  const totalRegisteredUnits = courses.reduce((sum, c) => sum + c.units, 0);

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
            <View style={[styles.headerRow, { marginBottom: spacing.lg }]}>
              <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={{ padding: spacing.xs }}
              >
                <Feather name="arrow-left" size={22} color={colors.text} />
              </Pressable>
              <Text
                style={[
                  typography.h3,
                  { color: colors.text, flex: 1, marginLeft: spacing.sm },
                ]}
              >
                Course Management
              </Text>
            </View>

            <View
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: radius.lg,
                padding: spacing.md,
                marginBottom: spacing.lg,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: radius.sm,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${colors.primary}15`,
                  }}
                >
                  <Feather name="user-check" size={16} color={colors.primary} />
                </View>
                <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                  <Text style={[typography.small, { color: colors.textMuted }]}>
                    Matching against your profile
                  </Text>
                  <Text style={[typography.bodyStrong, { color: colors.text }]}>
                    {profile.faculty}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {profile.department} â€¢ {profile.level}L â€¢{" "}
                    {profile.semester === "first" ? "First" : "Second"} Semester
                    â€¢ {profile.academicSession}
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  typography.small,
                  { color: colors.textMuted, marginTop: spacing.sm },
                ]}
              >
                Dataset v{suggestionResult.datasetVersion} â€¢ Research 2026-12-17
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

            <SectionHeader
              icon="star"
              title="Suggested Courses"
              subtitle="These courses were found for your academic profile. Review them and remove any courses you are not registered for."
              count={suggestedEntries.length}
            />

            {suggestedEntries.length === 0 ? (
              <EmptyBlock
                icon="info"
                title="No suggestions for your profile yet"
                message="You can still add courses manually below."
              />
            ) : (
              <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
                {suggestedEntries.map((s) => (
                  <SuggestionRow
                    key={s.entry.id}
                    entry={s.entry}
                    applicabilityNote={s.applicabilityNote}
                    state={getEntryState(s.entry)}
                    onToggle={() => toggleSuggestion(s.entry)}
                    onUpdateTitle={(v) => updateEntryField(s.entry.id, "title", v)}
                    onUpdateUnits={(v) => updateEntryField(s.entry.id, "units", v)}
                  />
                ))}
              </View>
            )}

            {facultyLeadEntries.length > 0 ? (
              <>
                <SectionHeader
                  icon="alert-triangle"
                  title="Faculty-level leads"
                  subtitle="Applicability not confirmed. These appear in a faculty timetable or document, but they may not apply to your department or programme. Confirm with your department before selecting."
                  count={facultyLeadEntries.length}
                  tone="warning"
                />
                <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
                  {facultyLeadEntries.map((s) => (
                    <SuggestionRow
                      key={s.entry.id}
                      entry={s.entry}
                      applicabilityNote={s.applicabilityNote}
                      state={getEntryState(s.entry)}
                      onToggle={() => toggleSuggestion(s.entry)}
                      onUpdateTitle={(v) => updateEntryField(s.entry.id, "title", v)}
                      onUpdateUnits={(v) => updateEntryField(s.entry.id, "units", v)}
                    />
                  ))}
                </View>
              </>
            ) : null}

            {selectedCount > 0 ? (
              <Pressable
                onPress={handleConfirmSelected}
                disabled={isBusy}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  borderRadius: radius.md,
                  overflow: "hidden",
                  marginBottom: spacing.xl,
                  opacity: isBusy ? 0.7 : pressed ? 0.9 : 1,
                })}
              >
                <LinearGradient
                  colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    paddingVertical: spacing.md,
                    alignItems: "center",
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: spacing.xs,
                  }}
                >
                  <Feather name="check" size={18} color="#FFFFFF" />
                  <Text style={[typography.bodyStrong, { color: "#FFFFFF" }]}>
                    Confirm {selectedCount} selected course
                    {selectedCount === 1 ? "" : "s"}
                  </Text>
                </LinearGradient>
              </Pressable>
            ) : null}

            <SectionHeader
              icon="bookmark"
              title="My Registered Courses"
              subtitle={`${courses.length} course${
                courses.length === 1 ? "" : "s"
              } â€¢ ${totalRegisteredUnits} total units`}
              count={courses.length}
            />

            {courses.length === 0 ? (
              <EmptyBlock
                icon="book-open"
                title="No courses yet"
                message="Confirm a suggestion above or add one manually below."
              />
            ) : (
              <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
                {courses.map((course) => {
                  const isEditing = editingRegisteredId === course.id;
                  return (
                    <View
                      key={course.id}
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                        borderRadius: radius.md,
                        padding: spacing.md,
                      }}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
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
                            {course.source === "catalogue_confirmed"
                              ? " â€¢ From verified suggestion"
                              : " â€¢ Manual"}
                          </Text>
                        </View>
                      </View>

                      {isEditing ? (
                        <View style={{ marginTop: spacing.md }}>
                          <FormField
                            label="Course code"
                            value={editCode}
                            onChangeText={(t) => {
                              setEditCode(t);
                              setEditErrors({});
                            }}
                            error={editErrors.code}
                            autoCapitalize="characters"
                            autoCorrect={false}
                          />
                          <FormField
                            label="Course title"
                            value={editTitle}
                            onChangeText={(t) => {
                              setEditTitle(t);
                              setEditErrors({});
                            }}
                            error={editErrors.title}
                            autoCapitalize="words"
                          />
                          <FormField
                            label="Credit units"
                            value={editUnits}
                            onChangeText={(t) => {
                              setEditUnits(t);
                              setEditErrors({});
                            }}
                            error={editErrors.units}
                            keyboardType="numeric"
                          />
                          <View style={{ flexDirection: "row", gap: spacing.sm }}>
                            <Pressable
                              onPress={cancelEditRegistered}
                              style={{
                                flex: 1,
                                paddingVertical: spacing.sm,
                                borderRadius: radius.md,
                                borderWidth: 1,
                                borderColor: colors.border,
                                alignItems: "center",
                              }}
                            >
                              <Text
                                style={[
                                  typography.bodyStrong,
                                  { color: colors.text },
                                ]}
                              >
                                Cancel
                              </Text>
                            </Pressable>
                            <Pressable
                              onPress={saveEditRegistered}
                              disabled={isBusy}
                              style={{
                                flex: 1,
                                paddingVertical: spacing.sm,
                                borderRadius: radius.md,
                                backgroundColor: colors.primary,
                                alignItems: "center",
                                opacity: isBusy ? 0.7 : 1,
                              }}
                            >
                              {isBusy ? (
                                <ActivityIndicator color="#FFFFFF" />
                              ) : (
                                <Text
                                  style={[
                                    typography.bodyStrong,
                                    { color: "#FFFFFF" },
                                  ]}
                                >
                                  Save
                                </Text>
                              )}
                            </Pressable>
                          </View>
                        </View>
                      ) : (
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "flex-end",
                            gap: spacing.md,
                            marginTop: spacing.sm,
                          }}
                        >
                          <Pressable
                            onPress={() => startEditRegistered(course)}
                            hitSlop={8}
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Feather name="edit-2" size={14} color={colors.primary} />
                            <Text
                              style={[
                                typography.small,
                                { color: colors.primary, fontWeight: "700" },
                              ]}
                            >
                              Edit
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => handleRemoveRegistered(course)}
                            hitSlop={8}
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Feather name="trash-2" size={14} color={colors.danger} />
                            <Text
                              style={[
                                typography.small,
                                { color: colors.danger, fontWeight: "700" },
                              ]}
                            >
                              Remove
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}

            <SectionHeader
              icon="plus-circle"
              title="Add a course manually"
              subtitle="Use this if a course is missing from the suggestions or has details you want to enter yourself."
              count={null}
            />

            <View
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: radius.lg,
                padding: spacing.lg,
                marginBottom: spacing.xl,
              }}
            >
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                <View style={{ flex: 1.4 }}>
                  <FormField
                    label="Course code"
                    placeholder="COS 101"
                    value={manualCode}
                    onChangeText={(t) => {
                      setManualCode(t);
                      setManualErrors({});
                    }}
                    error={manualErrors.code}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => titleRef.current?.focus()}
                  />
                </View>
                <View style={{ flex: 0.8 }}>
                  <FormField
                    ref={unitsRef}
                    label="Units"
                    placeholder="3"
                    value={manualUnits}
                    onChangeText={(t) => {
                      setManualUnits(t);
                      setManualErrors({});
                    }}
                    error={manualErrors.units}
                    keyboardType="numeric"
                    returnKeyType="done"
                    onSubmitEditing={handleManualAdd}
                  />
                </View>
              </View>
              <FormField
                ref={titleRef}
                label="Course title"
                placeholder="Introduction to Computing"
                value={manualTitle}
                onChangeText={(t) => {
                  setManualTitle(t);
                  setManualErrors({});
                }}
                error={manualErrors.title}
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => unitsRef.current?.focus()}
              />
              <Pressable
                onPress={handleManualAdd}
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

            <Text
              style={[
                typography.small,
                {
                  color: colors.textMuted,
                  textAlign: "center",
                  marginTop: spacing.md,
                },
              ]}
            >
              Prototype build: suggestions come from a bundled evidence-based
              dataset. No live catalogue or backend is connected.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

interface SectionHeaderProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle: string;
  count: number | null;
  tone?: "default" | "warning";
}

function SectionHeader({
  icon,
  title,
  subtitle,
  count,
  tone = "default",
}: SectionHeaderProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const iconColor = tone === "warning" ? colors.warning : colors.primary;

  return (
    <View style={[styles.sectionHeader, { marginBottom: spacing.md }]}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: radius.sm,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: `${iconColor}15`,
        }}
      >
        <Feather name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ marginLeft: spacing.sm, flex: 1 }}>
        <Text style={[typography.h3, { color: colors.text }]}>{title}</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {subtitle}
        </Text>
      </View>
      {count !== null ? (
        <View
          style={{
            paddingHorizontal: spacing.sm,
            paddingVertical: 2,
            borderRadius: radius.pill,
            backgroundColor: `${iconColor}15`,
          }}
        >
          <Text
            style={[typography.small, { color: iconColor, fontWeight: "700" }]}
          >
            {count}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface EmptyBlockProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  message: string;
}

function EmptyBlock({ icon, title, message }: EmptyBlockProps) {
  const { colors, spacing, radius, typography } = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: colors.border,
        marginBottom: spacing.xl,
      }}
    >
      <Feather name={icon} size={26} color={colors.textMuted} />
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
        {message}
      </Text>
    </View>
  );
}

interface SuggestionRowProps {
  entry: CatalogueCourseEntry;
  applicabilityNote: string | null;
  state: EntryState;
  onToggle: () => void;
  onUpdateTitle: (v: string) => void;
  onUpdateUnits: (v: string) => void;
}

function SuggestionRow({
  entry,
  applicabilityNote,
  state,
  onToggle,
  onUpdateTitle,
  onUpdateUnits,
}: SuggestionRowProps) {
  const { colors, spacing, radius, typography } = useTheme();
  const missingData = !entry.title || entry.units === null;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: state.checked ? colors.primary : colors.border,
        borderWidth: 1,
        borderRadius: radius.md,
        padding: spacing.md,
      }}
    >
      <Pressable
        onPress={onToggle}
        style={{ flexDirection: "row", alignItems: "center" }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: state.checked }}
      >
        <Feather
          name={state.checked ? "check-square" : "square"}
          size={22}
          color={state.checked ? colors.primary : colors.textMuted}
        />
        <View style={{ flex: 1, marginLeft: spacing.sm }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              flexWrap: "wrap",
            }}
          >
            <Text
              style={[
                typography.bodyStrong,
                { color: colors.text, fontWeight: "700" },
              ]}
            >
              {entry.code}
            </Text>
            <EvidenceBadge status={entry.verificationStatus} />
          </View>
          <Text
            style={[typography.caption, { color: colors.text, marginTop: 2 }]}
          >
            {entry.title ?? "Title not verified â€” enter below"}
          </Text>
          <Text
            style={[
              typography.caption,
              { color: colors.textMuted, marginTop: 2 },
            ]}
          >
            {entry.units !== null
              ? `${entry.units} unit${entry.units === 1 ? "" : "s"}`
              : "Units not verified â€” enter below"}
          </Text>
        </View>
      </Pressable>

      {entry.conflictNotes ? (
        <View
          style={{
            marginTop: spacing.sm,
            backgroundColor: `${colors.warning}15`,
            borderRadius: radius.sm,
            padding: spacing.sm,
            flexDirection: "row",
            alignItems: "flex-start",
            gap: spacing.xs,
          }}
        >
          <Feather
            name="alert-triangle"
            size={14}
            color={colors.warning}
            style={{ marginTop: 2 }}
          />
          <Text style={[typography.small, { color: colors.text, flex: 1 }]}>
            {entry.conflictNotes}
          </Text>
        </View>
      ) : null}

      {applicabilityNote ? (
        <Text
          style={[
            typography.small,
            { color: colors.textMuted, marginTop: spacing.sm },
          ]}
        >
          {applicabilityNote}
        </Text>
      ) : null}

      <Text
        style={[
          typography.small,
          { color: colors.textMuted, marginTop: spacing.xs },
        ]}
      >
        Source: {entry.sourceIds.join(", ")}
      </Text>

      {state.checked ? (
        <View style={{ marginTop: spacing.md }}>
          <FormField
            label="Confirm title"
            value={state.title}
            onChangeText={onUpdateTitle}
            autoCapitalize="words"
            error={state.title.trim() ? undefined : "Enter the course title"}
          />
          <FormField
            label="Confirm units"
            value={state.units}
            onChangeText={onUpdateUnits}
            keyboardType="numeric"
            error={
              Number.isInteger(Number(state.units.trim())) &&
              Number(state.units.trim()) > 0
                ? undefined
                : "Enter whole-number credit units"
            }
          />
          {missingData ? (
            <Text style={[typography.small, { color: colors.textMuted }]}>
              This suggestion is missing verified details. Enter them above
              before confirming.
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  scrollContent: { flexGrow: 1 },
  contentWrapper: { width: "100%", maxWidth: 480, alignSelf: "center" },
  headerRow: { flexDirection: "row", alignItems: "center" },
  sectionHeader: { flexDirection: "row", alignItems: "center" },
});
