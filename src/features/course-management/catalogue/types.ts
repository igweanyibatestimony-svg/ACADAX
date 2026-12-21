export type EvidenceTier =
  | "official_adun"
  | "credible_secondary_adun"
  | "nuc_reference"
  | "needs_confirmation";

export type VerificationStatus =
  | "official"
  | "credible_secondary"
  | "nuc_reference"
  | "needs_confirmation";

export type Confidence = "high" | "medium" | "low";

export type SourceType =
  | "official_website"
  | "official_handbook"
  | "adun_uploaded_timetable"
  | "adun_course_compact"
  | "adun_registration_form"
  | "adun_exam_timetable"
  | "adun_report_form"
  | "adun_practical_manual"
  | "nuc_reference"
  | "secondary_directory";

export type CatalogueLevel = 100 | 200 | 300 | 400 | 500;
export type CatalogueSemester = "first" | "second";

export type ApplicabilityScope =
  | "faculty"
  | "department"
  | "programme"
  | "unknown";

export type ApplicabilityStatus =
  | "confirmed_for_scope"
  | "lead_for_scope"
  | "applicability_not_confirmed";

export interface CatalogueSourceReference {
  id: string;
  title: string;
  publisher: string;
  url: string;
  sourceType: SourceType;
  evidenceTier: EvidenceTier;
  dateAccessed: string;
  notes: string;
}

export interface CatalogueCourseEntry {
  id: string;
  code: string;
  title: string | null;
  units: number | null;
  faculty: string;
  department: string | null;
  programme: string | null;
  level: CatalogueLevel | null;
  semester: CatalogueSemester | null;
  academicSession: string | null;
  scope: ApplicabilityScope;
  applicabilityStatus: ApplicabilityStatus;
  verificationStatus: VerificationStatus;
  confidence: Confidence;
  sourceIds: string[];
  conflictNotes: string | null;
  notes: string | null;
  lastCheckedAt: string;
  status: "active" | "retired";
}

export type CourseEvidenceStatus =
  | "course_level_evidence_available"
  | "no_course_level_evidence";

export interface FacultyCoverage {
  faculty: string;
  courseEntriesCount: number;
  evidenceStatus: CourseEvidenceStatus;
  notes: string;
  sourceIds: string[];
}

export interface CourseCatalogueDataset {
  datasetVersion: string;
  researchDate: string;
  generatedAt: string;
  sources: CatalogueSourceReference[];
  entries: CatalogueCourseEntry[];
  facultyCoverage: FacultyCoverage[];
}