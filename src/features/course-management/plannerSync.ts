import {
  loadStudyPlanner,
  persistStudyPlanner,
} from "@/features/study-planner/storage";

export async function getPlannerTaskCountForCourse(
  courseId: string
): Promise<number> {
  const state = await loadStudyPlanner();
  return state.tasks.filter((task) => task.courseId === courseId).length;
}

export async function syncCourseCodeInPlanner(
  courseId: string,
  newCode: string
): Promise<number> {
  const state = await loadStudyPlanner();
  let updated = 0;

  const tasks = state.tasks.map((task) => {
    if (task.courseId === courseId && task.courseCode !== newCode) {
      updated += 1;
      return {
        ...task,
        courseCode: newCode,
        updatedAt: new Date().toISOString(),
      };
    }
    return task;
  });

  if (updated > 0) {
    persistStudyPlanner({ tasks });
  }

  return updated;
}