import type { Level, Semester } from "@/features/profile/student";
import type { Faculty } from "@/features/profile/academicOptions";

export type CourseSource = "manual" | "catalogue_confirmed" | "student_corrected";

export interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
  source?: CourseSource;
  catalogueEntryId?: string;
}

export interface CourseInput {
  code: string;
  title: string;
  units: string;
}

export interface CourseFieldErrors {
  code?: string;
  title?: string;
  units?: string;
}

export interface ProfileFormInput {
  faculty: Faculty | null;
  department: string;
  level: Level | null;
  academicSession: string;
  semester: Semester | null;
  courses: Course[];
}
import { useStudent } from "@/features/profile/StudentContext";
export interface ProfileSetupFieldErrors {
  faculty?: string;
  department?: string;
  level?: string;
  academicSession?: string;
  semester?: string;
  courses?: string;
}

export type ProfileSetupResult =
  | {
      ok: false;
      code: "VALIDATION_ERROR";
      message: string;
      fieldErrors: ProfileSetupFieldErrors;
    }
  | {
      ok: false;
      code: "BACKEND_NOT_CONNECTED";
      message: string;
    };

const SESSION_PATTERN = /^(\d{4})\/(\d{4})$/;

export function normalizeCourseCode(code: string): string {
  return code.trim().replace(/\s+/g, " ").toUpperCase();
}

export function validateCourseInput(
  input: CourseInput,
  existingCourses: Course[]
): CourseFieldErrors {
  const errors: CourseFieldErrors = {};
  const code = normalizeCourseCode(input.code);
  const title = input.title.trim();
  const unitsRaw = input.units.trim();

  if (!code) {
    errors.code = "Enter a course code.";
  } else if (
    existingCourses.some(
      (course) => normalizeCourseCode(course.code) === code
    )
  ) {
    errors.code = "This course code has already been added.";
  }

  if (!title) {
    errors.title = "Enter a course title.";
  }

  if (!unitsRaw) {
    errors.units = "Enter credit units.";
  } else {
    const units = Number(unitsRaw);
    if (!Number.isInteger(units) || units <= 0) {
      errors.units = "Credit units must be a whole number greater than 0.";
    }
  }

  return errors;
}

export function createCourseFromInput(
  input: CourseInput,
  options?: { source?: CourseSource; catalogueEntryId?: string }
): Course {
  const source = options?.source ?? "manual";
  return {
    id: `course-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    code: normalizeCourseCode(input.code),
    title: input.title.trim(),
    units: Number(input.units.trim()),
    source,
    catalogueEntryId: options?.catalogueEntryId,
  };
}

export function validateProfileSetup(
  input: ProfileFormInput
): ProfileSetupFieldErrors {
  const errors: ProfileSetupFieldErrors = {};

  if (!input.faculty) {
    errors.faculty = "Select your faculty.";
  }

  if (!input.department.trim()) {
    errors.department = "Enter your department.";
  }

  if (!input.level) {
    errors.level = "Select your level.";
  }

  if (!input.semester) {
    errors.semester = "Select your semester.";
  }

  const session = input.academicSession.trim();
  if (!session) {
    errors.academicSession = "Enter your academic session.";
  } else {
    const match = session.match(SESSION_PATTERN);
    if (!match) {
      errors.academicSession = "Use format YYYY/YYYY, e.g. 2025/2026.";
    } else if (Number(match[2]) !== Number(match[1]) + 1) {
      errors.academicSession =
        "Academic session years must be consecutive, e.g. 2025/2026.";
    }
  }

  if (input.courses.length === 0) {
    errors.courses = "Add at least one registered course.";
  } else {
    const seen = new Set<string>();
    for (const course of input.courses) {
      const normalized = normalizeCourseCode(course.code);
      if (seen.has(normalized)) {
        errors.courses = "Duplicate course codes are not allowed.";
        break;
      }
      seen.add(normalized);
    }
  }

  return errors;
}

// Prototype only: no backend exists yet.
export async function saveProfileSetupPrototype(
  input: ProfileFormInput
): Promise<ProfileSetupResult> {
  const fieldErrors = validateProfileSetup(input);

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
      "Prototype build: academic profile and courses are not connected to a backend yet. Nothing was saved.",
  };
}