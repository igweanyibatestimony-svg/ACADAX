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
  type RegisterFieldName,
} from "@/features/profile/student";
import { registerStudentPrototype } from "@/features/profile/register";
import { useStudent } from "@/features/profile/StudentContext";

type NoticeKind = "info" | "error" | "success";
interface Notice {
  kind: NoticeKind;
  message: string;
}

export default function RegisterScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const {
    continueAsPrototypeSession,
    isHydrated,
    isAuthenticated,
    profile,
  } = useStudent();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [canContinuePrototype, setCanContinuePrototype] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const clearFieldError = (field: RegisterFieldName) => {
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
      const result = await registerStudentPrototype({
        fullName,
        email,
        password,
        confirmPassword,
      });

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
            setCanContinuePrototype(true);
          }
        }
      }
    } catch {
      setNotice({
        kind: "error",
        message: "Unable to create your account right now. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinuePrototype = () => {
    continueAsPrototypeSession({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
    });
    router.replace("/");
  };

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
              Create account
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
              Get started with ACADAX.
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
              label="Full name"
              placeholder="Your full name"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                clearFieldError("fullName");
              }}
              error={errors.fullName}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
            />

            <FormField
              ref={emailRef}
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
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              onSubmitEditing={() => confirmRef.current?.focus()}
              rightAccessory={
                <PasswordToggle
                  fieldLabel="password"
                  visible={showPassword}
                  onPress={() => setShowPassword((prev) => !prev)}
                />
              }
            />

            <FormField
              ref={confirmRef}
              label="Confirm password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                clearFieldError("confirmPassword");
              }}
              error={errors.confirmPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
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
                  Create account
                </Text>
              )}
            </Pressable>

            {canContinuePrototype ? (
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
                  Continue as local prototype session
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
                Already have an account?{" "}
              </Text>
              <Link
                href={"/login" as Href}
                style={[typography.caption, { color: colors.primary }]}
              >
                Sign in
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