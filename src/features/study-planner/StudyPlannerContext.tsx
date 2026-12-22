import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createEmptyStudyPlannerState,
  type StudyPlannerState,
  type StudyTask,
  type StudyTaskPriority,
} from "./types";
import { loadStudyPlanner, persistStudyPlanner } from "./storage";
import { normaliseTitle } from "./validation";

interface AddTaskInput {
  courseId: string;
  courseCode: string;
  title: string;
  description?: string;
  scheduledDate: string;
  startTime?: string;
  durationMinutes?: number;
  priority: StudyTaskPriority;
}

interface StudyPlannerContextValue extends StudyPlannerState {
  isHydrated: boolean;
  addTask: (input: AddTaskInput) => StudyTask;
  updateTask: (id: string, patch: Partial<StudyTask>) => void;
  deleteTask: (id: string) => void;
  markCompleted: (id: string) => void;
  markPending: (id: string) => void;
  markCancelled: (id: string) => void;
}

const StudyPlannerContext = createContext<
  StudyPlannerContextValue | undefined
>(undefined);

type PlannerStateUpdater = (
  current: StudyPlannerState
) => StudyPlannerState;

export function StudyPlannerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<StudyPlannerState>(
    createEmptyStudyPlannerState
  );
  const stateRef = useRef(state);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    loadStudyPlanner().then((loaded) => {
      if (active) {
        stateRef.current = loaded;
        setState(loaded);
        setIsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Mutations always read the latest state, not the snapshot from the render
  // that created the callback. This prevents quick consecutive task changes
  // from silently replacing one another.
  const update = (updater: PlannerStateUpdater) => {
    const next = updater(stateRef.current);
    if (next === stateRef.current) return;
    stateRef.current = next;
    setState(next);
    persistStudyPlanner(next);
  };

  const addTask = (input: AddTaskInput): StudyTask => {
    const now = new Date().toISOString();
    const task: StudyTask = {
      id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      courseId: input.courseId,
      courseCode: input.courseCode,
      title: normaliseTitle(input.title),
      description: input.description?.trim() || undefined,
      scheduledDate: input.scheduledDate,
      startTime: input.startTime || undefined,
      durationMinutes: input.durationMinutes,
      priority: input.priority,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };
    update((current) => ({ tasks: [...current.tasks, task] }));
    return task;
  };

  const updateTask = (id: string, patch: Partial<StudyTask>) => {
    const now = new Date().toISOString();
    update((current) => {
      if (!current.tasks.some((task) => task.id === id)) return current;
      return {
        tasks: current.tasks.map((task) =>
          task.id === id ? { ...task, ...patch, id, updatedAt: now } : task
        ),
      };
    });
  };

  const deleteTask = (id: string) => {
    update((current) => {
      if (!current.tasks.some((task) => task.id === id)) return current;
      return { tasks: current.tasks.filter((task) => task.id !== id) };
    });
  };

  const markCompleted = (id: string) => {
    updateTask(id, {
      status: "completed",
      completedAt: new Date().toISOString(),
    });
  };

  const markPending = (id: string) => {
    updateTask(id, { status: "pending", completedAt: undefined });
  };

  const markCancelled = (id: string) => {
    updateTask(id, { status: "cancelled", completedAt: undefined });
  };

  const value = useMemo<StudyPlannerContextValue>(
    () => ({
      ...state,
      isHydrated,
      addTask,
      updateTask,
      deleteTask,
      markCompleted,
      markPending,
      markCancelled,
    }),
    [state, isHydrated]
  );

  return (
    <StudyPlannerContext.Provider value={value}>
      {children}
    </StudyPlannerContext.Provider>
  );
}

export function useStudyPlanner(): StudyPlannerContextValue {
  const ctx = useContext(StudyPlannerContext);
  if (!ctx) {
    throw new Error("useStudyPlanner must be used inside StudyPlannerProvider");
  }
  return ctx;
}
