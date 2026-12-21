import React from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useTheme } from "@/theme";
import { useStudent } from "@/features/profile/StudentContext";
import type { ActivationStatus } from "@/features/profile/student";

const STATUS_META: Record<
  ActivationStatus,
  {
    label: string;
    icon: keyof typeof Feather.glyphMap;
    tone: "muted" | "warning" | "success" | "danger";
  }
> = {
  inactive: { label: "Inactive", icon: "lock", tone: "muted" },
  pending_verification: {
    label: "Pending verification",
    icon: "clock",
    tone: "warning",
  },
  active: { label: "Active", icon: "check-circle", tone: "success" },
  expired: { label: "Expired", icon: "x-circle", tone: "danger" },
};

export default function ProfileScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { account, profile, courses, activation, logout } = useStudent();

  const statusMeta = STATUS_META[activation.status];
  const toneColor = {
    muted: colors.textMuted,
    warning: colors.warning,
    success: colors.success,
    danger: colors.danger,
  }[statusMeta.tone];

  const handleLogout = () => {
    logout();
    router.replace("/login" as Href);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[typography.h1, { color: colors.text }]}>Profile</Text>
        <Text
          style={[
            typography.body,
            {
              color: colors.textMuted,
              marginTop: spacing.xs,
              marginBottom: spacing.xl,
            },
          ]}
        >
          Your account and semester activation.
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              marginBottom: spacing.lg,
            },
          ]}
        >
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            ACCOUNT
          </Text>
          <Text
            style={[typography.h3, { color: colors.text, marginTop: spacing.xs }]}
          >
            {account?.fullName ?? "—"}
          </Text>
          <Text
            style={[
              typography.body,
              { color: colors.textMuted, marginTop: 2 },
            ]}
          >
            {account?.email ?? "—"}
          </Text>

          {profile ? (
            <View style={{ marginTop: spacing.md }}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                ACADEMIC PROFILE
              </Text>
              <Text
                style={[
                  typography.body,
                  { color: colors.text, marginTop: spacing.xs },
                ]}
              >
                {profile.faculty} · {profile.department}
              </Text>
              <Text
                style={[
                  typography.caption,
                  { color: colors.textMuted, marginTop: 2 },
                ]}
              >
                {profile.level} Level ·{" "}
                {profile.semester === "first" ? "First" : "Second"} Semester ·{" "}
                {profile.academicSession}
              </Text>
            </View>
          ) : null}
        </View>

        {profile ? (
          <Pressable
            onPress={() => router.push("/courses" as Href)}
            accessibilityRole="button"
            style={({ pressed }) => ({
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.lg,
              padding: spacing.lg,
              marginBottom: spacing.lg,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: radius.sm,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${colors.primary}15`,
                    marginRight: spacing.sm,
                  }}
                >
                  <Feather name="book-open" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyStrong, { color: colors.text }]}>
                    Manage Courses
                  </Text>
                  <Text
                    style={[
                      typography.caption,
                      { color: colors.textMuted, marginTop: 2 },
                    ]}
                  >
                    {courses.length}{" "}
                    {courses.length === 1 ? "course" : "courses"} registered ·
                    Review suggestions, add or edit
                  </Text>
                </View>
              </View>
              <Feather
                name="chevron-right"
                size={20}
                color={colors.textMuted}
              />
            </View>
          </Pressable>
        ) : null}

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.lg,
              marginBottom: spacing.lg,
            },
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              SEMESTER ACTIVATION
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: spacing.sm,
                paddingVertical: 2,
                borderRadius: radius.pill,
                backgroundColor: `${toneColor}15`,
              }}
            >
              <Feather name={statusMeta.icon} size={12} color={toneColor} />
              <Text
                style={[
                  typography.small,
                  { color: toneColor, fontWeight: "700" },
                ]}
              >
                {statusMeta.label}
              </Text>
            </View>
          </View>

          <Text
            style={[
              typography.h2,
              { color: colors.text, marginTop: spacing.md },
            ]}
          >
            ₦{activation.feeNaira.toLocaleString()}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            per semester
          </Text>

          {activation.expiresAt ? (
            <Text
              style={[
                typography.caption,
                { color: colors.textMuted, marginTop: spacing.sm },
              ]}
            >
              Expires: {new Date(activation.expiresAt).toLocaleDateString()}
            </Text>
          ) : null}

          <View
            style={{
              height: 1,
              backgroundColor: colors.border,
              marginVertical: spacing.md,
            }}
          />

          <Text
            style={[
              typography.caption,
              { color: colors.textMuted, marginBottom: spacing.sm },
            ]}
          >
            Activation unlocks:
          </Text>
          {[
            "Full course workspace & materials",
            "AI tutor grounded in your notes",
            "Study planner & exam preparation",
            "Timetable and shared suggestions",
          ].map((item) => (
            <View
              key={item}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: spacing.xs,
              }}
            >
              <Feather name="check" size={14} color={colors.primary} />
              <Text
                style={[
                  typography.body,
                  { color: colors.text, marginLeft: spacing.sm },
                ]}
              >
                {item}
              </Text>
            </View>
          ))}

          <View
            style={{
              backgroundColor: `${colors.warning}12`,
              borderColor: `${colors.warning}40`,
              borderWidth: 1,
              borderRadius: radius.md,
              padding: spacing.md,
              marginTop: spacing.md,
              flexDirection: "row",
              alignItems: "flex-start",
              gap: spacing.sm,
            }}
          >
            <Feather name="info" size={16} color={colors.warning} />
            <Text style={[typography.small, { color: colors.text, flex: 1 }]}>
              Payment verification is not connected yet. Activation cannot be
              unlocked until the backend verifies a real payment.
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          accessibilityRole="button"
          style={({ pressed }) => ({
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingVertical: spacing.md,
            alignItems: "center",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={[typography.bodyStrong, { color: colors.danger }]}>
            Log Out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: 100 },
  card: { borderWidth: 1 },
});