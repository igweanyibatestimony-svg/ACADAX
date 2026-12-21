import type {
  ApplicabilityScope,
  ApplicabilityStatus,
  CatalogueCourseEntry,
  CatalogueLevel,
  CatalogueSemester,
  Confidence,
  CourseCatalogueDataset,
  FacultyCoverage,
  VerificationStatus,
} from "./types";
import { CATALOGUE_SOURCES } from "./sources";

const RESEARCH_DATE = "2026-12-17";

const FOS = "Faculty of Science";
const LAW = "Faculty of Law";
const FAMSS = "Faculty of Arts, Management & Social Sciences";
const FEET = "Faculty of Engineering and Engineering Technology";
const FMS = "Faculty of Maritime Studies";

type EntryExtra = {
  title?: string | null;
  units?: number | null;
  notes?: string | null;
  conflictNotes?: string | null;
  confidence?: Confidence;
  sourceIds?: string[];
};

interface MakeEntryInput {
  code: string;
  faculty: string;
  level: CatalogueLevel | null;
  semester: CatalogueSemester | null;
  academicSession: string | null;
  scope: ApplicabilityScope;
  applicabilityStatus: ApplicabilityStatus;
  sourceIds: string[];
  title?: string | null;
  units?: number | null;
  department?: string | null;
  programme?: string | null;
  verificationStatus?: VerificationStatus;
  confidence?: Confidence;
  notes?: string | null;
  conflictNotes?: string | null;
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeEntry(input: MakeEntryInput): CatalogueCourseEntry {
  const sessionPart = (input.academicSession ?? "unknown").replace(/\//g, "-");
  return {
    id: `adun-${slug(input.faculty)}-${input.level ?? "unknown"}-${
      input.semester ?? "unknown"
    }-${sessionPart}-${slug(input.code)}`,
    code: input.code,
    title: input.title ?? null,
    units: input.units ?? null,
    faculty: input.faculty,
    department: input.department ?? null,
    programme: input.programme ?? null,
    level: input.level,
    semester: input.semester,
    academicSession: input.academicSession,
    scope: input.scope,
    applicabilityStatus: input.applicabilityStatus,
    verificationStatus: input.verificationStatus ?? "credible_secondary",
    confidence: input.confidence ?? "medium",
    sourceIds: input.sourceIds,
    conflictNotes: input.conflictNotes ?? null,
    notes: input.notes ?? null,
    lastCheckedAt: RESEARCH_DATE,
    status: "active",
  };
}

function buildFacultyLeadEntries(params: {
  faculty: string;
  level: CatalogueLevel;
  semester: CatalogueSemester;
  academicSession: string;
  sourceIds: string[];
  codes: string[];
  extraByCode?: Record<string, EntryExtra>;
}): CatalogueCourseEntry[] {
  return params.codes.map((code) => {
    const extra = params.extraByCode?.[code];
    return makeEntry({
      code,
      faculty: params.faculty,
      level: params.level,
      semester: params.semester,
      academicSession: params.academicSession,
      scope: "faculty",
      applicabilityStatus: "applicability_not_confirmed",
      sourceIds: extra?.sourceIds ?? params.sourceIds,
      title: extra?.title,
      units: extra?.units,
      notes: extra?.notes,
      conflictNotes: extra?.conflictNotes,
      confidence: extra?.confidence,
    });
  });
}

// ---------------------------------------------------------------------------
// Faculty of Science — first semester, 2025/2026, 100 level (S1)
// ---------------------------------------------------------------------------
const FOS_100_FIRST_2025_2026_CODES = [
  "GST 111",
  "ADUN-APRE 109",
  "BIO 101",
  "ADUN-FRS 103",
  "ADUN-MTH 125",
  "ADUN-CSC 111",
  "STA 111",
  "MTH 103",
  "MTH 101",
  "PHY 101",
  "ADUN-MTH 123",
  "COS 101",
  "ADUN-CEB 101",
  "PHY 107",
  "CHM 101",
  "ADUN-FRS 101",
  "ADUN-MTH 127",
  "BIO 107",
  "ADUN-FRS 113",
  "ADUN-APRE 105",
  "ADUN-SEN 111",
  "PHY 103",
  "CHM 107",
  "ADUN-FRS 107",
  "ADUN-FRS 117",
  "ADUN-MTH 121",
];

const FOS_100_FIRST_2025_2026 = buildFacultyLeadEntries({
  faculty: FOS,
  level: 100,
  semester: "first",
  academicSession: "2025/2026",
  sourceIds: ["S1"],
  codes: FOS_100_FIRST_2025_2026_CODES,
  extraByCode: {
    "CHM 107": {
      sourceIds: ["S1", "S6"],
      notes:
        "Code appears in the Science first-semester timetable (S1) and is named in the CHM practical manual (S6). No title or units are stated by either source.",
    },
  },
});

// ---------------------------------------------------------------------------
// Faculty of Science — first semester, 2025/2026, 200 level (S1)
// LAW 211 removed: unusual in Science timetable, applicability unconfirmed.
// ---------------------------------------------------------------------------
const FOS_200_FIRST_2025_2026_CODES = [
  "ADUN-CEB 201",
  "CSC 203",
  "ADUN-CYB 205",
  "BIO 201",
  "ADUN-FRS 204",
  "ADUN-SEN 209",
  "PHY 205",
  "IMT 303",
  "ADUN-CSC 203",
  "MTH 204",
  "COS 201",
  "FRS 203",
  "PHY 201",
  "IFT 211",
  "ADUN-CSC 207",
  "BIO 205",
  "ADUN-CEB 207",
  "CYB 201",
  "FRS 205",
  "PSY 215",
  "PHY 208",
  "CYB 203",
  "ADUN-PHY 203",
  "ADUN-MTH 325",
  "ADUN-SEN 203",
  "IMT 301",
  "ADUN-CEB 205",
  "MCB 211",
  "ADUN-SEN 211",
  "ADUN-FRS 201",
  "IMT 307",
  "ADUN-CEB 211",
  "ADUN-CEB 203",
  "FRS 201",
  "PHY 207",
  "ADUN-MTH 327",
  "CHM 211",
  "BIO 203",
  "ADUN-FRS 205",
  "CHM 213",
  "ADUN-CEB 221",
  "ADUN-CSC 205",
  "ENT 211",
  "ADUN-MTH 321",
  "PHY 211",
  "ADUN-MTH 323",
  "BCH 201",
  "ZOO 211",
  "SEN 201",
  "ADUN-MTH 329",
  "MTH 201",
  "CHM 207",
];

const FOS_200_FIRST_2025_2026 = buildFacultyLeadEntries({
  faculty: FOS,
  level: 200,
  semester: "first",
  academicSession: "2025/2026",
  sourceIds: ["S1"],
  codes: FOS_200_FIRST_2025_2026_CODES,
  extraByCode: {
    "CSC 203": {
      conflictNotes:
        "The timetable lists both CSC 203 and ADUN-CSC 203; their relationship is not confirmed.",
    },
    "ADUN-CSC 203": {
      conflictNotes:
        "The timetable lists both CSC 203 and ADUN-CSC 203; their relationship is not confirmed.",
    },
    "ENT 211": {
      notes:
        "The same code appears in the FAMSS English 200-level report with title and units there. Those values are not assumed for Science here; title and units remain null for this entry.",
    },
  },
});

// ---------------------------------------------------------------------------
// Faculty of Law — first semester, 2024/2025, LL.B full-time (S2)
// Titles are from the exam timetable. Units and level are not stated -> null.
// ---------------------------------------------------------------------------
const LAW_FIRST_2024_2025_COURSES: Array<{ code: string; title: string }> = [
  { code: "PPL 311", title: "Law of Commercial Transactions I" },
  { code: "JIL 401", title: "Oil & Gas Law I" },
  { code: "JIL 423", title: "Equity & Trust I" },
  { code: "IPPL 323", title: "Family Law I" },
  { code: "JIL 431", title: "Law of Evidence" },
  { code: "IPPL 321", title: "Law of Torts I" },
  { code: "JIL 333", title: "Human Rights Law I" },
  { code: "JIL 441", title: "Introduction to Legal Practice I" },
  { code: "PPL 331", title: "Criminal Law I" },
  { code: "JIL 405", title: "Legal Research & Writing I" },
  { code: "PPL 421", title: "Land Law I" },
  { code: "IPPL 203", title: "Law of Contract I" },
  { code: "PSY 101", title: "Introduction to Psychology" },
  { code: "JIL 407", title: "Shipping & Admiralty Law II" },
  { code: "IRS 101", title: "Ancestors of Contemporary Int’l System" },
  { code: "ENT 211", title: "Entrepreneurship & Innovation" },
  { code: "JIL 101", title: "Legal Method I" },
  { code: "JIL 403", title: "Conflict of Laws I" },
  { code: "ADUN-PPL 113", title: "Digital Skills for Undergraduates" },
  { code: "PPL 213", title: "Law of Banking & Insurance I" },
  { code: "ECO 111", title: "Introduction to Principles of Economics" },
  { code: "JIL 201", title: "Nigerian Legal System I" },
  { code: "LAW 101", title: "English for Legal Writing" },
  { code: "ADUN-JIL 203", title: "Intro to Nigerian Customary Law I" },
  { code: "JIL 309", title: "Environmental Law I" },
  { code: "IRS 103", title: "Introduction to African Politics" },
  { code: "ADUN-PPL 111", title: "Intro to Soft Skills Dev" },
  { code: "PPL 201", title: "Constitutional Law I" },
  { code: "PPL 233", title: "Administrative Law 1" },
  { code: "PHL 105", title: "Intro to Social & Political Philosophy" },
];

const LAW_FIRST_2024_2025 = LAW_FIRST_2024_2025_COURSES.map(
  ({ code, title }) =>
    makeEntry({
      code,
      title,
      faculty: LAW,
      level: null,
      semester: "first",
      academicSession: "2024/2025",
      scope: "programme",
      applicabilityStatus: "lead_for_scope",
      programme: "LL.B Law",
      sourceIds: ["S2"],
      confidence: "medium",
      notes:
        "Course appears in the LL.B full-time first-semester 2024/2025 examination timetable. Level and units are not stated.",
    })
);

// ---------------------------------------------------------------------------
// FAMSS — Accounting, 100 level, second semester, 2024/2025 (S3)
// Codes and units from the form. Titles are not printed -> null.
// ---------------------------------------------------------------------------
const FAMSS_ACC_100_SECOND_2024_2025_ITEMS: Array<{
  code: string;
  units: number;
  notes: string;
}> = [
  {
    code: "ACC 102",
    units: 3,
    notes:
      "Registration form lists abbreviation IFA II; full title not verified. Marked C (compulsory).",
  },
  {
    code: "ADUN-ACC 104",
    units: 3,
    notes:
      "Registration form lists abbreviation DLT(DLT); full title not verified. Marked C (compulsory).",
  },
  {
    code: "ADUN-ACC 106",
    units: 3,
    notes:
      "Registration form lists abbreviation ESD; full title not verified. Marked C (compulsory).",
  },
  {
    code: "ADUN-ECO 114",
    units: 3,
    notes:
      "Registration form lists abbreviation EM; full title not verified. Marked E (elective).",
  },
  {
    code: "AMS 102",
    units: 2,
    notes:
      "Registration form lists abbreviation BM; full title not verified. Marked C (compulsory).",
  },
  {
    code: "AMS 104",
    units: 2,
    notes:
      "Registration form lists abbreviation PPM; full title not verified. Marked C (compulsory).",
  },
  {
    code: "GST 112",
    units: 2,
    notes:
      "Registration form lists abbreviation NPC; full title not verified. Marked C (compulsory).",
  },
];

const FAMSS_ACC_100_SECOND_2024_2025 =
  FAMSS_ACC_100_SECOND_2024_2025_ITEMS.map((item) =>
    makeEntry({
      code: item.code,
      units: item.units,
      faculty: FAMSS,
      department: "Accounting",
      level: 100,
      semester: "second",
      academicSession: "2024/2025",
      scope: "department",
      applicabilityStatus: "lead_for_scope",
      sourceIds: ["S3"],
      confidence: "low",
      notes: item.notes,
    })
  );

// ---------------------------------------------------------------------------
// FAMSS — English programme, 200 level, first semester, 2025/2026 (S4)
// ---------------------------------------------------------------------------
const FAMSS_ENGLISH_200_FIRST_2025_2026 = [
  makeEntry({
    code: "ENT 211",
    title: "Entrepreneur and Innovation",
    units: 2,
    faculty: FAMSS,
    department: "English",
    programme: "English and Literary Studies",
    level: 200,
    semester: "first",
    academicSession: "2025/2026",
    scope: "programme",
    applicabilityStatus: "lead_for_scope",
    sourceIds: ["S4"],
    confidence: "low",
    notes:
      "From a Continuous Assessment and Examination Report Form for 200 Level, First Semester 2025/2026.",
  }),
];

// ---------------------------------------------------------------------------
// Additional Faculty of Science evidence entries (S5 compact, S6 manual)
// CHM titles remain null because the manual does not state titles.
// ---------------------------------------------------------------------------
const FOS_ADDITIONAL_EVIDENCE_ENTRIES = [
  makeEntry({
    code: "COS 102",
    title: "Introduction to Problem Solving",
    units: 3,
    faculty: FOS,
    level: null,
    semester: "second",
    academicSession: "2023/2024",
    scope: "faculty",
    applicabilityStatus: "applicability_not_confirmed",
    sourceIds: ["S5"],
    confidence: "medium",
    notes:
      "Course compact. The document header also references SEN 405 and does not state the level.",
  }),
  makeEntry({
    code: "CHM 108",
    faculty: FOS,
    level: null,
    semester: null,
    academicSession: null,
    scope: "faculty",
    applicabilityStatus: "applicability_not_confirmed",
    sourceIds: ["S6"],
    confidence: "low",
    notes:
      "Named in the CHM practical manual. Title, units, semester, level and session are not stated.",
  }),
  makeEntry({
    code: "CHM 103",
    faculty: FOS,
    level: null,
    semester: null,
    academicSession: null,
    scope: "faculty",
    applicabilityStatus: "applicability_not_confirmed",
    sourceIds: ["S6"],
    confidence: "low",
    notes:
      "Named in the CHM practical manual. Title, units, semester, level and session are not stated.",
  }),
  makeEntry({
    code: "CHM 105",
    faculty: FOS,
    level: null,
    semester: null,
    academicSession: null,
    scope: "faculty",
    applicabilityStatus: "applicability_not_confirmed",
    sourceIds: ["S6"],
    confidence: "low",
    notes:
      "Named in the CHM practical manual. Title, units, semester, level and session are not stated.",
  }),
];

export const ADUN_PROTOTYPE_COURSES: CatalogueCourseEntry[] = [
  ...FOS_100_FIRST_2025_2026,
  ...FOS_200_FIRST_2025_2026,
  ...LAW_FIRST_2024_2025,
  ...FAMSS_ACC_100_SECOND_2024_2025,
  ...FAMSS_ENGLISH_200_FIRST_2025_2026,
  ...FOS_ADDITIONAL_EVIDENCE_ENTRIES,
];

function countEntriesForFaculty(faculty: string): number {
  return ADUN_PROTOTYPE_COURSES.filter((entry) => entry.faculty === faculty)
    .length;
}

export const FACULTY_COVERAGE: FacultyCoverage[] = [
  {
    faculty: FOS,
    courseEntriesCount: countEntriesForFaculty(FOS),
    evidenceStatus: "course_level_evidence_available",
    notes:
      "Course-level evidence from a 2025/2026 first-semester timetable (S1), a COS 102 compact (S5) and a CHM practical manual (S6). Timetable entries are faculty-level leads; applicability is not confirmed. CHM codes are named by the practical manual but no titles are stated. Some timetable slots group multiple codes (for example BIO 101 / ADUN-FRS 103 / ADUN-MTH 125); separate course relationships are not confirmed.",
    sourceIds: ["S1", "S5", "S6"],
  },
  {
    faculty: LAW,
    courseEntriesCount: countEntriesForFaculty(LAW),
    evidenceStatus: "course_level_evidence_available",
    notes:
      "Course-level evidence from the LL.B full-time first-semester 2024/2025 examination timetable (S2). Titles are available; units and levels are not stated. One timetable entry, Intellectual Property Law, appeared without a course code and was excluded.",
    sourceIds: ["S2"],
  },
  {
    faculty: FAMSS,
    courseEntriesCount: countEntriesForFaculty(FAMSS),
    evidenceStatus: "course_level_evidence_available",
    notes:
      "Course-level leads from one Accounting 100-level registration form (S3: codes, units, abbreviations) and one English 200-level ENT 211 report form (S4). These are student/programme-level leads, not proof that every student in the faculty takes those courses.",
    sourceIds: ["S3", "S4"],
  },
  {
    faculty: FEET,
    courseEntriesCount: 0,
    evidenceStatus: "no_course_level_evidence",
    notes:
      "No ADUN-specific course registration list, lecture timetable, course compact or examination timetable for this faculty was located in this research pass. Manual course entry remains available.",
    sourceIds: ["S7"],
  },
  {
    faculty: FMS,
    courseEntriesCount: 0,
    evidenceStatus: "no_course_level_evidence",
    notes:
      "No ADUN-specific course registration list, lecture timetable, course compact or examination timetable for this faculty was located in this research pass. Manual course entry remains available.",
    sourceIds: ["S7"],
  },
];

export const ADUN_PROTOTYPE_CATALOGUE: CourseCatalogueDataset = {
  datasetVersion: "0.1.1",
  researchDate: RESEARCH_DATE,
  generatedAt: RESEARCH_DATE,
  sources: CATALOGUE_SOURCES,
  entries: ADUN_PROTOTYPE_COURSES,
  facultyCoverage: FACULTY_COVERAGE,
};