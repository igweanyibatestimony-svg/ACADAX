import type { StudyTask, StudyTaskPriority } from "./types";

export interface StudyTaskInput {
  courseId: string;
  courseCode: string;
  title: string;
  description?: string;
  scheduledDate: string;
  startTime?: string;
  durationMinutes?: number;
  priority: StudyTaskPriority;
}

export type StudyTaskFieldErrors = Partial<
  Record<keyof StudyTaskInput, string>
>;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function normaliseTitle(title: string): string {
  return title.trim().replace(/\s+/g, " ");
}

export function validateStudyTaskInput(
  input: StudyTaskInput,
  existingTasks: StudyTask[]
): StudyTaskFieldErrors {
  const errors: StudyTaskFieldErrors = {};

  if (!input.courseId || !input.courseCode) {
    errors.courseId = "Please select a registered course.";
  }

  const title = normaliseTitle(input.title);
  if (!title) {
    errors.title = "Please enter a task title.";
  } else if (title.length < 2) {
    errors.title = "Title must be at least 2 characters.";
  }

  if (!input.scheduledDate) {
    errors.scheduledDate = "Please pick a study date.";
  } else if (!DATE_PATTERN.test(input.scheduledDate)) {
    errors.scheduledDate = "Date must be in YYYY-MM-DD format.";
  }

  if (input.startTime && !TIME_PATTERN.test(input.startTime)) {
    errors.startTime = "Start time must be HH:mm (24-hour).";
  }

  if (
    input.durationMinutes !== undefined &&
    (!Number.isFinite(input.durationMinutes) ||
      input.durationMinutes <= 0 ||
      !Number.isInteger(input.durationMinutes))
  ) {
    errors.durationMinutes = "Duration must be a positive whole number.";
  }

  // Duplicate prevention: same course + same title + same date
  const duplicate = existingTasks.find(
    (t) =>
      t.courseId === input.courseId &&
      normaliseTitle(t.title).toLowerCase() === title.toLowerCase() &&
      t.scheduledDate === input.scheduledDate &&
      t.status !== "cancelled"
  );
  if (duplicate) {
    errors.title = "You already have this study task for this date.";
  }

  return errors;
}

export function hasErrors(errors: StudyTaskFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}