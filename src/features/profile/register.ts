import {
  EMAIL_PATTERN,
  MIN_PASSWORD_LENGTH,
  type AuthFieldErrors,
  type AuthResult,
  type RegisterInput,
} from "@/features/profile/student";

export function validateRegisterInput(input: RegisterInput): AuthFieldErrors {
  const errors: AuthFieldErrors = {};

  const fullName = input.fullName.trim();
  if (!fullName) {
    errors.fullName = "Enter your full name.";
  } else if (fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  const email = input.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!input.password) {
    errors.password = "Enter a password.";
  } else if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = "Re-enter your password.";
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

// Prototype only: no backend exists yet.
export async function registerStudentPrototype(
  input: RegisterInput
): Promise<AuthResult> {
  const fieldErrors = validateRegisterInput(input);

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
      "Prototype build: registration is not connected to a backend yet. No account was created and nothing was stored.",
  };
}