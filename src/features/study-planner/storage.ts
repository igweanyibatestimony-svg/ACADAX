import {
  createEmptyStudyPlannerState,
  type StudyPlannerState,
  type StudyTask,
} from "./types";

const STORAGE_KEY = "acadax_study_planner_v1";

let memoryStore: string | null = null;

function readRaw(): string | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage.getItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return memoryStore;
}

function writeRaw(value: string): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, value);
      return;
    }
  } catch {
    // ignore
  }
  memoryStore = value;
}

export async function loadStudyPlanner(): Promise<StudyPlannerState> {
  const raw = readRaw();
  if (!raw) return createEmptyStudyPlannerState();
  try {
    const parsed = JSON.parse(raw) as Partial<StudyPlannerState>;
    return {
      tasks: Array.isArray(parsed.tasks) ? (parsed.tasks as StudyTask[]) : [],
    };
  } catch {
    return createEmptyStudyPlannerState();
  }
}

export function persistStudyPlanner(state: StudyPlannerState): void {
  writeRaw(JSON.stringify(state));
}