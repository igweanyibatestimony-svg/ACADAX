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
import { Link, Redirect, useRouter, type Href } from "expo-router";
import { useTheme } from "@/theme";
import { FormField } from "@/components/ui/FormField";
import { PasswordToggle } from "@/components/ui/PasswordToggle";
import {
  MIN_PASSWORD_LENGTH,
  type AuthFieldErrors,
  type LoginFieldName,
} from "@/features/profile/student";
import { loginStudentPrototype } from "@/features/profile/login";
import { useStudent } from "@/features/profile/StudentContext";

type NoticeKind = "info" | "error" | "success";
interface Notice {
  kind: NoticeKind;
  message: string;
}

export default function LoginScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const {
    account,
    continueAsPrototypeSession,
    isHydrated,
    isAuthenticated,
    profile,
  } = useStudent();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [canContinuePrototype, setCanContinuePrototype] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordRef = useRef<TextInputInstance>(null);

  const clearFieldError = (field: LoginFieldName) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setNotice(null);
    setCanContinuePrototype(false);
    setIsSubmitting(true);

    try {
      const result = await loginStudentPrototype({ email, password });

      if (!result.ok) {
        if (result.code === "VALIDATION_ERROR" && result.fieldErrors) {
          setErrors(result.fieldErrors);
          setNotice(null);
        } else {
          setNotice({
            kind: result.code === "BACKEND_NOT_CONNECTED" ? "info" : "error",
            message: result.message,
          });

          if (result.code === "BACKEND_NOT_CONNECTED") {
            const normalizedEmail = email.trim().toLowerCase();
            if (account && account.email === normalizedEmail) {
              setCanContinuePrototype(true);
            }
          }
        }
      }
    } catch {
      setNotice({
        kind: "error",
        message: "Unable to sign in right now. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinuePrototype = () => {
    if (!account) return;
    continueAsPrototypeSession({
      fullName: account.fullName,
      email: account.email,
    });
    router.replace("/");
  };

  const normalizedEmail = email.trim().toLowerCase();
  const hasMatchingLocalAccount =
    !!account && account.email === normalizedEmail;

  // --- ROUTE GUARD (placed after all hooks) ---
  if (!isHydrated) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }
  if (isAuthenticated && profile) return <Redirect href="/(student)" />;
  if (isAuthenticated && !profile)
    return <Redirect href={"/profile-setup" as Href} />;
  // --------------------------------------------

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
          contentContainerStyle={[styles.scrollContent, { padding: spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrapper}>
            <Text style={[typography.h1, { color: colors.text }]}>
              Welcome back
            </Text>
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
              Sign in to continue to ACADAX.
            </Text>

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

            <FormField
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearFieldError("email");
              }}
              error={errors.email}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <FormField
              ref={passwordRef}
              label="Password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearFieldError("password");
              }}
              error={errors.password}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              rightAccessory={
                <PasswordToggle
                  fieldLabel="password"
                  visible={showPassword}
                  onPress={() => setShowPassword((prev) => !prev)}
                />
              }
            />

            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              style={({ pressed }) => ({
                backgroundColor: colors.primary,
                borderRadius: radius.md,
                paddingVertical: spacing.md,
                alignItems: "center",
                justifyContent: "center",
                marginTop: spacing.sm,
                opacity: isSubmitting ? 0.7 : pressed ? 0.9 : 1,
              })}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={[typography.bodyStrong, { color: "#FFFFFF" }]}>
                  Sign in
                </Text>
              )}
            </Pressable>

            {canContinuePrototype && hasMatchingLocalAccount ? (
              <Pressable
                onPress={handleContinuePrototype}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  paddingVertical: spacing.md,
                  paddingHorizontal: spacing.md,
                  alignItems: "center",
                  marginTop: spacing.sm,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                  Continue with local prototype session
                </Text>
                <Text
                  style={[
                    typography.caption,
                    {
                      color: colors.textMuted,
                      textAlign: "center",
                      marginTop: 2,
                    },
                  ]}
                >
                  Prototype only — no password is verified or stored.
                </Text>
              </Pressable>
            ) : null}

            <View style={[styles.footer, { marginTop: spacing.xl }]}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Don&apos;t have an account?{" "}
              </Text>
              <Link
                href={"/register" as Href}
                style={[typography.caption, { color: colors.primary }]}
              >
                Create one
              </Link>
            </View>

            <Text
              style={[
                typography.small,
                {
                  color: colors.textMuted,
                  textAlign: "center",
                  marginTop: spacing.xl,
                },
              ]}
            >
              Prototype build: accounts cannot be signed in yet and no data is
              saved on this device.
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
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  contentWrapper: { width: "100%", maxWidth: 480, alignSelf: "center" },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});