// ADUN faculties (5 faculties)
// Source: Admiralty University of Nigeria faculties listing
export const FACULTY_OPTIONS = [
  "Faculty of Science",
  "Faculty of Law",
  "Faculty of Engineering and Engineering Technology",
  "Faculty of Maritime Studies",
  "Faculty of Arts, Management & Social Sciences",
] as const;

export type Faculty = (typeof FACULTY_OPTIONS)[number];

export const FACULTY_ABBREVIATIONS: Record<Faculty, string> = {
  "Faculty of Science": "FOS",
  "Faculty of Law": "FOL",
  "Faculty of Engineering and Engineering Technology": "FEET",
  "Faculty of Maritime Studies": "FMS",
  "Faculty of Arts, Management & Social Sciences": "FAMSS",
};

export const LEVEL_OPTIONS = [100, 200, 300, 400, 500] as const;
export const SEMESTER_OPTIONS = ["first", "second"] as const;