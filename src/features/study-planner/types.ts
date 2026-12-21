export type StudyTaskPriority = "low" | "medium" | "high";

export type StudyTaskStatus = "pending" | "completed" | "cancelled";

export interface StudyTask {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  description?: string;
  scheduledDate: string;       // "YYYY-MM-DD"
  startTime?: string;          // "HH:mm" 24-hour
  durationMinutes?: number;
  priority: StudyTaskPriority;
  status: StudyTaskStatus;
  createdAt: string;           // ISO 8601
  updatedAt: string;           // ISO 8601
  completedAt?: string;        // ISO 8601
}

export interface StudyPlannerState {
  tasks: StudyTask[];
}

export function createEmptyStudyPlannerState(): StudyPlannerState {
  return { tasks: [] };
}