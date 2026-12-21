import type { AcademicProfile } from "@/features/profile/student";
import type { Course } from "@/features/profile/profile-setup";
import { normalizeCourseCode } from "@/features/profile/profile-setup";
import { ADUN_PROTOTYPE_CATALOGUE } from "./catalogue/adunPrototypeDataset";
import type { CatalogueCourseEntry } from "./catalogue/types";

export type SuggestionBucket = "suggested" | "faculty_leads";

export interface CatalogueSuggestion {
  entry: CatalogueCourseEntry;
  bucket: SuggestionBucket;
  applicabilityNote: string | null;
  alreadyRegistered: boolean;
}

export interface CatalogueSuggestionResult {
  datasetVersion: string;
  suggestions: CatalogueSuggestion[];
  coverageNote: string | null;
}

function norm(value: string): string {
  return value.trim().toLowerCase();
}

function departmentMatches(
  profileDepartment: string,
  entryDepartment: string | null
): boolean | null {
  if (!entryDepartment) return null;
  const d = norm(profileDepartment);
  const e = norm(entryDepartment);
  if (!d) return false;
  return d === e || d.includes(e) || e.includes(d);
}

function programmeMatches(
  profileDepartment: string,
  programme: string
): boolean {
  const d = norm(profileDepartment);
  const p = norm(programme);
  if (!d) return false;
  if (d === p || p.includes(d) || d.includes(p)) return true;
  const words = p.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  return words.some((word) => d.includes(word));
}

export function getCatalogueSuggestionsForProfile(
  profile: AcademicProfile,
  registeredCourses: Course[] = []
): CatalogueSuggestionResult {
  const dataset = ADUN_PROTOTYPE_CATALOGUE;
  const registeredCodes = new Set(
    registeredCourses.map((course) => normalizeCourseCode(course.code))
  );
  const suggestions: CatalogueSuggestion[] = [];

  for (const entry of dataset.entries) {
    if (entry.status !== "active") continue;

    if (norm(entry.faculty) !== norm(profile.faculty)) continue;
    if (entry.level !== null && entry.level !== profile.level) continue;
    if (entry.semester !== null && entry.semester !== profile.semester)
      continue;
    if (
      entry.academicSession !== null &&
      norm(entry.academicSession) !== norm(profile.academicSession)
    )
      continue;

    let bucket: SuggestionBucket = "faculty_leads";
    let applicabilityNote: string | null = null;

    if (entry.department !== null) {
      const deptMatch = departmentMatches(profile.department, entry.department);
      if (!deptMatch) continue;
      bucket = "suggested";
      applicabilityNote = entry.programme
        ? `Programme: ${entry.programme}. Confirm applicability with your department.`
        : "Department-level evidence — confirm with your department before relying on it.";
    } else if (entry.programme !== null) {
      if (programmeMatches(profile.department, entry.programme)) {
        bucket = "suggested";
        applicabilityNote = `Programme: ${entry.programme}. Confirm applicability with your department.`;
      } else {
        bucket = "faculty_leads";
        applicabilityNote = `Programme-specific (${entry.programme}) — applicability not confirmed.`;
      }
    } else {
      bucket = "faculty_leads";
      applicabilityNote =
        "Faculty-level lead — applicability not confirmed. Confirm with your department.";
    }

    if (
      entry.level === null ||
      entry.semester === null ||
      entry.academicSession === null
    ) {
      applicabilityNote = `${applicabilityNote ?? ""} Level/semester/session not fully stated by source.`.trim();
    }

    suggestions.push({
      entry,
      bucket,
      applicabilityNote,
      alreadyRegistered: registeredCodes.has(normalizeCourseCode(entry.code)),
    });
  }

  const coverage = dataset.facultyCoverage.find(
    (item) => norm(item.faculty) === norm(profile.faculty)
  );

  let coverageNote: string | null = null;
  if (suggestions.length === 0) {
    if (!coverage || coverage.evidenceStatus === "no_course_level_evidence") {
      coverageNote =
        "No evidence-based suggestions are available for this profile yet. You can still add courses manually.";
    } else {
      coverageNote =
        "No matching evidence-based suggestions for your current level, semester and session. You can still add courses manually.";
    }
  }

  return {
    datasetVersion: dataset.datasetVersion,
    suggestions,
    coverageNote,
  };
}
