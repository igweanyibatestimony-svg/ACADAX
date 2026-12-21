import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createDefaultActivation,
  type AcademicProfile,
  type SemesterActivation,
  type StudentAccount,
} from "@/features/profile/student";
import {
  createCourseFromInput,
  normalizeCourseCode,
  validateCourseInput,
  type Course,
  type CourseInput,
} from "@/features/profile/profile-setup";
import type { CatalogueCourseEntry } from "@/features/course-management/catalogue/types";
import {
  getPlannerTaskCountForCourse,
  syncCourseCodeInPlanner,
} from "@/features/course-management/plannerSync";

const STORAGE_KEY = "acadax_local_student_state_v1";

let memoryStore: string | null = null;

function readRawStorage(): string | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage.getItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage read errors
  }
  return memoryStore;
}

function writeRawStorage(value: string): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, value);
      return;
    }
  } catch {
    // Ignore storage write errors
  }
  memoryStore = value;
}

function clearRawStorage(): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
  } catch {
    // Ignore storage clear errors
  }
  memoryStore = null;
}

export interface LocalStudentState {
  account: StudentAccount | null;
  profile: AcademicProfile | null;
  courses: Course[];
  activation: SemesterActivation;
  isAuthenticated: boolean;
}

export function createEmptyStudentState(): LocalStudentState {
  return {
    account: null,
    profile: null,
    courses: [],
    activation: createDefaultActivation(),
    isAuthenticated: false,
  };
}

export type CourseMutationFailureCode =
  | "NOT_FOUND"
  | "DUPLICATE_CODE"
  | "VALIDATION_ERROR"
  | "PLANNER_TASKS_EXIST";

export type CourseMutationResult =
  | { ok: true; course: Course }
  | {
      ok: false;
      code: CourseMutationFailureCode;
      message: string;
      taskCount?: number;
    };

export type RemoveCourseResult =
  | { ok: true }
  | {
      ok: false;
      code: CourseMutationFailureCode;
      message: string;
      taskCount?: number;
    };

export interface ConfirmSuggestedCourseInput {
  entry: CatalogueCourseEntry;
  title: string;
  units: number;
}

export interface ConfirmSuggestedCoursesResult {
  added: Course[];
  skipped: Array<{ code: string; message: string }>;
}

interface StudentContextValue extends LocalStudentState {
  isHydrated: boolean;
  continueAsPrototypeSession: (input: {
    fullName: string;
    email: string;
  }) => void;
  saveAcademicProfile: (profile: AcademicProfile, courses: Course[]) => void;
  logout: () => void;
  addCourse: (input: CourseInput) => CourseMutationResult;
  updateCourse: (id: string, input: CourseInput) => Promise<CourseMutationResult>;
  removeCourse: (id: string) => Promise<RemoveCourseResult>;
  confirmSuggestedCourses: (
    items: ConfirmSuggestedCourseInput[]
  ) => ConfirmSuggestedCoursesResult;
}

const StudentContext = createContext<StudentContextValue | undefined>(
  undefined
);

function normalizeStoredCourse(course: Course): Course {
  return {
    ...course,
    source: course.source ?? "manual",
  };
}

async function loadState(): Promise<LocalStudentState> {
  const raw = readRawStorage();
  if (!raw) return createEmptyStudentState();

  try {
    const parsed = JSON.parse(raw) as Partial<LocalStudentState>;
    return {
      account: parsed.account ?? null,
      profile: parsed.profile ?? null,
      courses: Array.isArray(parsed.courses)
        ? (parsed.courses as Course[]).map(normalizeStoredCourse)
        : [],
      activation: parsed.activation ?? createDefaultActivation(),
      isAuthenticated: Boolean(parsed.isAuthenticated && parsed.account),
    };
  } catch {
    return createEmptyStudentState();
  }
}

function persistState(state: LocalStudentState): void {
  if (!state.account && !state.isAuthenticated) {
    clearRawStorage();
    return;
  }
  writeRawStorage(JSON.stringify(state));
}

function pickErrorMessage(errors: {
  code?: string;
  title?: string;
  units?: string;
}): string | null {
  return errors.code ?? errors.title ?? errors.units ?? null;
}

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalStudentState>(
    createEmptyStudentState
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    loadState().then((loaded) => {
      if (active) {
        setState(loaded);
        setIsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateState = (next: LocalStudentState) => {
    setState(next);
    persistState(next);
  };

  const continueAsPrototypeSession = (input: {
    fullName: string;
    email: string;
  }) => {
    const fullName = input.fullName.trim();
    const email = input.email.trim().toLowerCase();
    if (!fullName || !email) return;

    const account: StudentAccount = {
      id: `local-${Date.now()}`,
      fullName,
      email,
      createdAt: new Date().toISOString(),
    };

    updateState({
      ...state,
      account,
      isAuthenticated: true,
    });
  };

  const saveAcademicProfile = (
    profile: AcademicProfile,
    courses: Course[]
  ) => {
    updateState({
      ...state,
      profile,
      courses: courses.map(normalizeStoredCourse),
    });
  };

  const logout = () => {
    updateState({ ...state, isAuthenticated: false });
  };

  const addCourse = (input: CourseInput): CourseMutationResult => {
    const errors = validateCourseInput(input, state.courses);
    const message = pickErrorMessage(errors);

    if (message) {
      return {
        ok: false,
        code: errors.code?.includes("already")
          ? "DUPLICATE_CODE"
          : "VALIDATION_ERROR",
        message,
      };
    }

    const course = createCourseFromInput(input, { source: "manual" });
    updateState({ ...state, courses: [...state.courses, course] });
    return { ok: true, course };
  };

  const updateCourse = async (
    id: string,
    input: CourseInput
  ): Promise<CourseMutationResult> => {
    const existing = state.courses.find((course) => course.id === id);
    if (!existing) {
      return {
        ok: false,
        code: "NOT_FOUND",
        message: "Course not found.",
      };
    }

    const others = state.courses.filter((course) => course.id !== id);
    const errors = validateCourseInput(input, others);
    const message = pickErrorMessage(errors);

    if (message) {
      return {
        ok: false,
        code: errors.code?.includes("already")
          ? "DUPLICATE_CODE"
          : "VALIDATION_ERROR",
        message,
      };
    }

    const newCode = normalizeCourseCode(input.code);
    const updated: Course = {
      ...existing,
      code: newCode,
      title: input.title.trim(),
      units: Number(input.units.trim()),
      source: existing.source ?? "manual",
    };

    if (newCode !== existing.code) {
      await syncCourseCodeInPlanner(id, newCode);
    }

    updateState({
      ...state,
      courses: state.courses.map((course) =>
        course.id === id ? updated : course
      ),
    });

    return { ok: true, course: updated };
  };

  const removeCourse = async (id: string): Promise<RemoveCourseResult> => {
    const existing = state.courses.find((course) => course.id === id);
    if (!existing) {
      return {
        ok: false,
        code: "NOT_FOUND",
        message: "Course not found.",
      };
    }

    const taskCount = await getPlannerTaskCountForCourse(id);
    if (taskCount > 0) {
      return {
        ok: false,
        code: "PLANNER_TASKS_EXIST",
        message: `Cannot remove ${existing.code} because it is referenced by ${taskCount} Study Planner task${
          taskCount === 1 ? "" : "s"
        }.`,
        taskCount,
      };
    }

    updateState({
      ...state,
      courses: state.courses.filter((course) => course.id !== id),
    });
    return { ok: true };
  };

  const confirmSuggestedCourses = (
    items: ConfirmSuggestedCourseInput[]
  ): ConfirmSuggestedCoursesResult => {
    const added: Course[] = [];
    const skipped: Array<{ code: string; message: string }> = [];

    const existingCodes = new Set(
      state.courses.map((course) => normalizeCourseCode(course.code))
    );
    const batchCodes = new Set<string>();

    for (const item of items) {
      const code = normalizeCourseCode(item.entry.code);

      if (existingCodes.has(code) || batchCodes.has(code)) {
        skipped.push({ code, message: `${code} is already registered.` });
        continue;
      }

      const title = item.title.trim();
      const units = item.units;

      if (!title || !Number.isInteger(units) || units <= 0) {
        skipped.push({
          code,
          message: `Provide a valid title and whole-number credit units for ${code}.`,
        });
        continue;
      }

      batchCodes.add(code);
      const course = createCourseFromInput(
        { code, title, units: String(units) },
        { source: "catalogue_confirmed", catalogueEntryId: item.entry.id }
      );
      added.push(course);
    }

    if (added.length > 0) {
      updateState({ ...state, courses: [...state.courses, ...added] });
    }

    return { added, skipped };
  };

  const value = useMemo<StudentContextValue>(
    () => ({
      ...state,
      isHydrated,
      continueAsPrototypeSession,
      saveAcademicProfile,
      logout,
      addCourse,
      updateCourse,
      removeCourse,
      confirmSuggestedCourses,
    }),
    [state, isHydrated]
  );

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent(): StudentContextValue {
  const ctx = useContext(StudentContext);
  if (!ctx) {
    throw new Error("useStudent must be used inside StudentProvider");
  }
  return ctx;
}