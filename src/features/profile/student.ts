import type { Faculty } from "@/features/profile/academicOptions";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;
export const SEMESTER_ACTIVATION_FEE_NAIRA = 3000;

export type AcademicSession = `${number}/${number}`;
export type Level = 100 | 200 | 300 | 400 | 500;
export type Semester = "first" | "second";

// 1) Account: identity only. Passwords are NEVER stored.
export interface StudentAccount {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

// 2) Academic profile
export interface AcademicProfile {
  faculty: Faculty;
  department: string;
  level: Level;
  academicSession: AcademicSession;
  semester: Semester;
}

// 3) Activation state (payment logic not implemented yet)
export type ActivationStatus =
  | "inactive"
  | "pending_verification"
  | "active"
  | "expired";

export type PaymentVerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "failed";

export interface SemesterActivation {
  status: ActivationStatus;
  feeNaira: number;
  expiresAt: string | null;
  paymentVerification: PaymentVerificationStatus;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type RegisterFieldName =
  | "fullName"
  | "email"
  | "password"
  | "confirmPassword";

export type LoginFieldName = "email" | "password";

export type AuthFieldErrors = Partial<Record<RegisterFieldName, string>>;

export type AuthErrorCode =
  | "VALIDATION_ERROR"
  | "BACKEND_NOT_CONNECTED"
  | "INVALID_CREDENTIALS"
  | "UNKNOWN_ERROR";

export type AuthResult =
  | { ok: true; account: StudentAccount }
  | {
      ok: false;
      code: AuthErrorCode;
      message: string;
      fieldErrors?: AuthFieldErrors;
    };

export function createDefaultActivation(): SemesterActivation {
  return {
    status: "inactive",
    feeNaira: SEMESTER_ACTIVATION_FEE_NAIRA,
    expiresAt: null,
    paymentVerification: "unverified",
  };
}