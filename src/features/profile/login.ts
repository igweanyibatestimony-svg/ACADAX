import {
  EMAIL_PATTERN,
  MIN_PASSWORD_LENGTH,
  type AuthFieldErrors,
  type AuthResult,
  type LoginInput,
} from "@/features/profile/student";

export function validateLoginInput(input: LoginInput): AuthFieldErrors {
  const errors: AuthFieldErrors = {};

  const email = input.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!input.password) {
    errors.password = "Enter your password.";
  } else if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  return errors;
}

// Prototype only: no backend exists yet.
// Credentials cannot be verified and nothing is stored.
export async function loginStudentPrototype(
  input: LoginInput
): Promise<AuthResult> {
  const fieldErrors = validateLoginInput(input);

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  return {
    ok: false,
    code: "BACKEND_NOT_CONNECTED",
    message:
      "Prototype build: login is not connected to a backend yet. Your email and password were not verified and nothing was stored.",
  };
}