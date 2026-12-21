import type { CatalogueSourceReference } from "./types";

const ACCESSED = "2026-12-17";

export const CATALOGUE_SOURCES: CatalogueSourceReference[] = [
  {
    id: "S1",
    title: "First Semester Lectures Time Table — Faculty of Science (2025/2026)",
    publisher: "Admiralty University of Nigeria — uploaded copy on Scribd",
    url: "https://www.scribd.com/document/948858639/First-Semester-Lectures-Time-Table",
    sourceType: "adun_uploaded_timetable",
    evidenceTier: "credible_secondary_adun",
    dateAccessed: ACCESSED,
    notes:
      "Faculty of Science first-semester lecture timetable, 2025/2026. Lists course codes and levels; titles and credit units are not provided. Not an official ADUN website document.",
  },
  {
    id: "S2",
    title: "LL.B Full-Time First Semester 2024/2025 Final Examination Time-Table — Faculty of Law",
    publisher: "Admiralty University of Nigeria — uploaded copy on Scribd",
    url: "https://www.scribd.com/document/843477325/20242025-First-Semester-Exam-Time-Table",
    sourceType: "adun_exam_timetable",
    evidenceTier: "credible_secondary_adun",
    dateAccessed: ACCESSED,
    notes:
      "Faculty of Law examination timetable for the LL.B full-time programme, first semester 2024/2025. Provides course codes and titles; units and levels are not stated.",
  },
  {
    id: "S3",
    title:
      "ADUN/FAMSS/ACC/24/019 Course Registration Form — Accounting, 100 Level, Second Semester 2024/2025",
    publisher: "Admiralty University of Nigeria — uploaded copy on Scribd",
    url: "https://www.scribd.com/document/916524588/Admiralty-University-of-Nigeria-Adun-famss-acc-24-019-Course-Form",
    sourceType: "adun_registration_form",
    evidenceTier: "credible_secondary_adun",
    dateAccessed: ACCESSED,
    notes:
      "One Accounting student's registration form. Lists codes, units, and C/E marks. This is a student-level lead, not proof that all Accounting students take the same courses.",
  },
  {
    id: "S4",
    title:
      "Continuous Assessment and Examination Report Form — ENT 211, English Programme, 200 Level, First Semester 2025/2026",
    publisher: "Admiralty University of Nigeria — uploaded copy on Scribd",
    url: "https://www.scribd.com/document/1064969623/English-ENT-7",
    sourceType: "adun_report_form",
    evidenceTier: "credible_secondary_adun",
    dateAccessed: ACCESSED,
    notes:
      "Course report form for ENT 211: Entrepreneur and Innovation, 2 units, Department of English, English and Literary Studies programme.",
  },
  {
    id: "S5",
    title: "COS 102 Course Compact — Introduction to Problem Solving",
    publisher: "Admiralty University of Nigeria — uploaded copy on Scribd",
    url: "https://www.scribd.com/document/760327881/COS-102-COURSE-COMPACT",
    sourceType: "adun_course_compact",
    evidenceTier: "credible_secondary_adun",
    dateAccessed: ACCESSED,
    notes:
      "Course compact for COS 102: Introduction to Problem Solving, 3 units, second semester 2023/2024. The header also references SEN 405 and does not state the level.",
  },
  {
    id: "S6",
    title: "CHM 107 and CHM 108 Practical Manual",
    publisher: "Admiralty University of Nigeria — uploaded copy on Scribd",
    url: "https://www.scribd.com/document/999122139/CHM107andCHM108PRACTICALMANUAL",
    sourceType: "adun_practical_manual",
    evidenceTier: "credible_secondary_adun",
    dateAccessed: ACCESSED,
    notes:
      "Laboratory manual naming CHM 103, CHM 105, CHM 107 and CHM 108. Titles, semester, level and units are not stated.",
  },
  {
    id: "S7",
    title: "Admiralty University of Nigeria — Official Website",
    publisher: "Admiralty University of Nigeria",
    url: "https://adun.edu.ng/",
    sourceType: "official_website",
    evidenceTier: "official_adun",
    dateAccessed: ACCESSED,
    notes:
      "Used only for faculty/department context. It is not a course-registration or semester course list.",
  },
];