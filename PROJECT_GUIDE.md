ACADAX — Project Guide & Progress Log

1. What is ACADAX?

ACADAX is an academic helper app for students of Admiralty University of Nigeria (ADUN).

Think of it as a student’s academic companion. It is meant to help students:

· keep track of courses, lectures, assignments, tests and exams,
· upload and organise their own course materials,
· get AI help that is based on the materials they uploaded,
· plan realistic study schedules,
· see shared timetable information without treating rumours as official facts.

We are building it with React Native, Expo, Expo Router and TypeScript. That is just the technical toolkit. The important part is: we are building the look and feel ourselves with no outside UI kits.

Who owns what?

· Obi (Developer 1): Home Dashboard, Account & Onboarding, Study Planner, Assignments & Assessments.
· Dev 2 (you): Personal & Shared Timetable, Academic Materials & AI Tutor, Course Management, Exam Preparation.
· Shared work to agree on later: semester activation and payments, referral commissions, notifications, admin tools, testing and release.

---

2. The rules we agreed on (important!)

These are not just technical rules. They are product promises:

1. Never invent academic data. No fake lectures, no fake courses, no fake deadlines, no fake exam details. If we do not have real data, we show an honest empty state.
2. Students must enter their own registered courses. No pre-filled sample courses, no fixed course catalogue pretending to know every department.
3. Personal timetable is manual. Students enter their own lecture times. Venue/location is not part of the timetable form.
4. Notebooks are private by default. Sharing must be something the student deliberately chooses.
5. Shared timetable suggestions are not official. A student report cannot cancel a class for everyone. Only authorised people or admins can verify official changes.
6. No fake login. We never store plain-text passwords. We do not pretend local phone code is secure authentication.
7. No fake payment unlock. A student must never unlock premium access by clicking a button or editing local storage. Real payment must be verified by a real backend later.
8. The app must be ready for 3,000+ students later. That means clean structure now, so the real backend can plug in without rewriting everything.
9. TypeScript must stay happy. Before we move on or commit, npx tsc --noEmit must show zero errors.

Product decisions already confirmed

· Students can preview the app before activation, but must activate to use academic features.
· Proposed semester activation fee: ₦3,000.
· Referral commission: 33.33% — ₦1,000 for each successful activation.
· Course catalogues must be verified and organised by faculty, department, level, semester and academic session.
· Do not assume every department has the same courses.

---

3. What we have built so far

Part A — The foundation ✅

We removed the default Expo starter stuff and built our own base.

The theme system

This is like the app’s set of design ingredients:
· light and dark colours,
· spacing sizes,
· rounded corner sizes,
· text styles like headings, body text and small captions.

Everything uses a central useTheme() helper. That means if we change a colour or spacing rule in one place, the whole app updates. It also means light mode and dark mode work automatically.

Navigation shell

· The app opens through a root layout (wrapped in SafeAreaProvider, ThemeProvider, and StudentProvider).
· There is a bottom tab bar with Home, Planner, Study and Profile.
· Profile is fully built (Batch 5).
· Planner is fully built (Study Planner — new).
· Study is still a "Coming soon" placeholder (Dev 2's coordination area).
· The tab bar uses real Ionicons.
· Web layout fix applied (100vh height) so the bottom tab bar doesn't disappear.

Reusable UI pieces

We built a small set of shared building blocks:
· Card — the basic rounded surface used across the app.
· FormField — a reusable text input with label, error message and optional right-side accessory.
· PasswordToggle — the eye / eye-off button for showing and hiding passwords.

---

Part B — The Home Dashboard ✅ (Fully Wired)

The dashboard visual layout is complete. It has:

1. GreetingHeader — “Good morning”, “Ready to make progress today?”, notification bell with red dot, and the ACADAX logo.
2. GoalCard — the purple-to-blue gradient “Your semester goal” hero card.
3. GlanceGrid — three small cards for “Today at a glance”: Lectures, Tasks, Study sessions.
4. QuickAccessGrid — four shortcut buttons: Timetable, Materials, Assignments, AI Tutor.
5. ComingUpCard — a horizontal “Next lecture” card with a clean purple line on the left.

Dashboard fixes and updates applied:

· Moved static mock data into mockData.ts (for Quick Access routes).
· Wired QuickAccess buttons to navigate to Planner and Study.
· Fixed the bottom tab bar disappearing on web by wrapping the app in SafeAreaProvider, using web-friendly height handling, and removing a fixed tab height that was clipping text.
· Added the official ACADAX logo using expo-image.
· Batch 4 wiring: Dashboard now reads real account, profile, and courses from StudentContext.
· Replaced mock stats with honest zeros (0, 0, 0) — no fake numbers.
· Replaced the fake "CSC 201 - Intro to Programming" lecture with an honest empty state: "No upcoming lecture yet — Your next lecture will appear here once your timetable is added."
· Added a Log Out button.

---

Part C — Account & Onboarding (Completed ✅)

We built this as a frontend prototype. It validates properly, looks polished, and is structured so a real backend can replace the temporary parts later.

1. Registration screen (src/app/(auth)/register.tsx)
· collects full name, email, password and confirm password,
· checks the fields: name at least 2 characters, valid email, password at least 8 characters, confirm password must match,
· shows red inline errors under each field,
· clears an error as soon as the student starts fixing that field,
· has eye buttons to show/hide password and confirm password independently,
· shows a loading spinner on the button while “submitting”,
· links to the login screen,
· works in light and dark mode,
· shows an honest message after valid submit,
· Batch 4: offers a clearly labelled "Continue as local prototype session" button (Option B chosen).

2. Login screen (src/app/(auth)/login.tsx)
Same style and behaviour as registration, but with email and password only. It validates, shows errors, has a password eye toggle, shows a spinner, and links to registration. Batch 4: offers "Continue with local prototype session" when local account email matches.

3. The “brain” files for registration and login
Where: student.ts, register.ts, login.ts. These files contain the rules and types, not the screen visuals.

We separated three important ideas from the beginning:
· Account — full name, email, identity.
· Academic profile — faculty, department, level, academic session, semester.
· Activation — semester subscription status, expiry, payment verification status.

4. ADUN academic options (src/features/profile/academicOptions.ts)
We corrected the faculty list to the official five ADUN faculties:

1. Faculty of Science — FOS
2. Faculty of Law — FOL
3. Faculty of Engineering and Engineering Technology — FEET
4. Faculty of Maritime Studies — FMS
5. Faculty of Arts, Management & Social Sciences — FAMSS

Levels are 100, 200, 300, 400, 500. Semesters are First and Second. No faculty, level or semester is preselected.

5. Academic profile and manual course logic (src/features/profile/profile-setup.ts)
Validation rules only. Checks faculty, department, level, semester, consecutive years for academic session, at least one course, no duplicate course codes, no sample courses.

6. Academic profile setup screen (src/app/(onboarding)/profile-setup.tsx)
The polished onboarding screen with faculty choices, department field, level buttons, session field, semester buttons, and course management. Batch 4: on valid submit, saves to StudentContext via saveAcademicProfile() and navigates to /(student) dashboard (no backend call required in prototype mode).

---

Part D — Study Planner (Completed ✅)

This is a full, functional frontend feature — not a placeholder.

Data layer (src/features/study-planner/):
· types.ts — StudyTask interface (id, courseId, courseCode, title, description, scheduledDate, startTime, durationMinutes, priority, status, createdAt, updatedAt, completedAt), StudyTaskPriority, StudyTaskStatus, StudyPlannerState, createEmptyStudyPlannerState.
· validation.ts — validateStudyTaskInput, normaliseTitle, hasErrors, duplicate prevention (same course + same title + same date), date format (YYYY-MM-DD), time format (HH:mm), duration positive integer.
· storage.ts — loadStudyPlanner / persistStudyPlanner. Web: localStorage key acadax_study_planner_v1. Native: in-memory fallback.
· StudyPlannerContext.tsx — StudyPlannerProvider, useStudyPlanner(). Exposes tasks, isHydrated, addTask, updateTask, deleteTask, markCompleted, markPending, markCancelled.

Components (src/features/study-planner/components/):
· TaskCard.tsx — checkbox toggle, course code pill, title + description with strikethrough when completed, date, optional time, priority dot, Overdue badge (past date + pending), inline delete confirmation.
· TaskForm.tsx — course picker from registered courses, title, description, date via CalendarPicker, optional start time, optional duration, priority selector (low/medium/high).
· CalendarPicker.tsx — custom inline calendar, month navigation, highlights today and selected date. Pure React Native, no new packages.
· DailyView.tsx — today's tasks sorted by time then priority, honest empty state ("No tasks today").
· WeeklyView.tsx — this week's tasks grouped by day (Mon → Sun), honest empty state ("No tasks this week").
· StatsBar.tsx — Pending / Completed counts (hidden if no tasks).
· EmptyState.tsx — honest empty state (icon + title + subtitle).
· CourseRequiredNotice.tsx — shown if no registered courses.

Planner screen (src/app/(student)/planner.tsx):
· Header: "Planner" + "Plan study sessions around your courses."
· "+" button (top right) toggles the TaskForm.
· Course-required notice if no courses exist.
· StatsBar (Pending / Completed).
· Today / Week / All view toggle.
· TaskForm when open.
· View rendering: DailyView / WeeklyView / sorted TaskCards for All.
· paddingBottom: 100 on ScrollView to clear the tab bar.

Provider wiring: (student)/_layout.tsx wrapped <Tabs> with <StudyPlannerProvider> inside the existing guards.

Product rules honoured:
· No fake tasks, no fake stats, no invented courses.
· All tasks belong to a real registered course from profile-setup.
· Completion is user-marked only.
· Honest empty states and honest "no courses" gate.
· Persistence works across refresh on web (localStorage) / native in-memory.

---

4. Mistakes we hit and fixed (so nobody repeats them)

1. The 496-error red screen — Screen files must end in .tsx, logic files .ts. Fixed by routing code to the right file types.
2. Text input ref confusion — Used TextInputInstance type for field-to-field focus.
3. Route name confusion — Expo Router hides folders with brackets like (auth). Real paths: /register, /login, /profile-setup.
4. Duplicate Link import — Removed.
5. Metro cache ghost error — "Requiring unknown module" / connection refused. npx expo start --clear fixed it.
6. Wrong faculty list — Corrected to the 5 official ADUN faculties.
7. useStudent must be used inside StudentProvider — Fixed by wrapping root layout with StudentProvider.
8. Accidentally overwriting StudentContext.tsx — Fixed by restoring the context file and putting profile UI in src/app/(student)/profile.tsx.
9. GlanceGrid icon typing — string not assignable to Feather icon union. Fixed with as any on the mock icon names.
10. ComingUpCard prop name — Component expects title and time as separate props (not lecture / data). Fixed in Dashboard usage.

---

5. What is real right now vs what is only a prototype

Real and working ✅

· The theme system, light/dark mode, spacing, typography, reusable Card / FormField / PasswordToggle.
· All onboarding screens render and respond.
· Full validation (auth, profile, courses, study tasks).
· Password show/hide toggles, inline errors, loading spinners, gradient buttons, empty states.
· Duplicate course prevention and consecutive-year session check.
· Clean separation between screen files and logic files.
· Batch 4: Local prototype session via StudentContext (web localStorage / native in-memory). No passwords stored.
· Batch 4: Route guards on (student)/_layout.tsx, login.tsx, register.tsx, profile-setup.tsx. No redirect loops.
· Batch 4: Dashboard shows real account.fullName, real profile details, real course count. Honest zero stats. Honest "Coming up" empty state. Log Out works.
· Batch 5: Profile screen displays account info, academic profile summary, and Semester Activation card with honest status badge (inactive / pending_verification / active / expired), ₦3,000 fee from activation.feeNaira, benefits list, and "Payment verification not connected yet" honest notice. No fake unlock button.
· Study Planner (new): Full functional feature — data layer, validation, storage, context, task CRUD, custom calendar picker, Today/Week/All views, completed strikethrough, overdue flags, inline delete confirm, honest stats bar, localStorage persistence.
· TypeScript: npx tsc --noEmit passes with 0 errors.

Prototype only — not production-ready 🚧

· There is no real authentication. No server verifies passwords. Passwords are never stored anywhere.
· Local session persists on web (localStorage) but is not secure auth. Native fallback is in-memory only (cleared on app restart).
· Study Planner data persists on web via localStorage; no backend sync yet, no notifications, no cross-device sync.
· No backend, no PostgreSQL, no secure token storage, no payment provider.
· Activation cannot be unlocked — it is an honest read-only shell until backend payment verification exists.
· Study tab is still "Coming soon" — Dev 2 owns Materials, AI Tutor, Exam Prep coordination.
· Assignments & Assessments not yet built.

---

6. How to try what we have built

In the project folder:

```bash
npx expo start
```

If Expo acts weird with cache:

```bash
npx expo start --clear
```

Full flow test (web):

1. Visit http://localhost:8081/ → redirects to /login.
2. Click "Create one" → register with valid details → "Continue as local prototype session" → goes to /profile-setup.
3. Fill faculty, department, level, session (e.g. 2025/2026), semester, add at least 1 course → tap Save academic profile → goes to Dashboard.
4. Dashboard shows real name, real profile info, zero stats, honest "No upcoming lecture yet" card.
5. Refresh browser → stays logged in (localStorage persistence).
6. Tap Profile tab → Account card, Academic profile summary, Semester Activation card (Inactive, ₦3,000, benefits, honest notice).
7. Tap Planner tab → Study Planner:
   · If no tasks: honest empty state.
   · Tap "+" → pick a course, add title, pick date with the calendar, optional time/duration, pick priority → Save.
   · Task appears. Tap checkbox → strikethrough. Tap trash → confirm delete.
   · Switch Today / Week / All views.
   · Add a task with a past date → red overdue flag.
8. Tap Study tab → still "Coming soon" (Dev 2's area).
9. Tap Log Out → returns to /login.
10. Login with the same email + any valid-format password → "Continue with local prototype session" → back to Dashboard with saved profile + study tasks.

To check TypeScript:

```bash
npx tsc --noEmit
```

It should show zero errors.

---

7. What comes next

Immediate next step (Obi's scope): Assignments & Assessments.

· Before coding: send Dev 2 the proposed data shape and a short implementation plan.
· Then implement in steps, running npx tsc --noEmit after each step, and report what works and what remains incomplete.

Dev 2's immediate task: Course Management and verified course suggestions.

Later — after frontend academic features are built:

· Batch 6 — API contract (deferred per Dev 2 until features are defined so the contract reflects the real product).
· Batch 7 — Real backend + PostgreSQL (real password hashing, real sessions/tokens, server-side validation).
· Batch 8 — Real ₦3,000 payment verification (Paystack or Flutterwave webhook, server-side only).
· Batch 9+ — Dev 2's features: Personal & Shared Timetable (manual entry, no venue field, unverified community suggestions clearly marked, authorised verification), Academic Materials & Notebooks (private by default, uploads, grounded AI answers, optional sharing), Course Management catalogue (verified by faculty/department/level/semester/session), Exam Preparation (quizzes, flashcards, mock tests, feedback not presented as official marks).

Deferred / parked:

· Preview mode (deferred until main academic features exist).
· Department/programme dropdowns from updated ADUN list (parked).

---

8. Where everything lives (friendly project map)

Screens and navigation
· src/app/_layout.tsx — app root: SafeAreaProvider, ThemeProvider, StudentProvider, Stack.
· src/app/index.tsx — guarded entry point (hydration spinner → redirect based on auth/profile state).
· src/app/(auth)/register.tsx — registration screen (with prototype session fallback).
· src/app/(auth)/login.tsx — login screen (with prototype session fallback).
· src/app/(onboarding)/profile-setup.tsx — academic profile + manual courses screen (saves to context and routes to dashboard).
· src/app/(student)/_layout.tsx — bottom tabs with auth + profile guards, wrapped with StudyPlannerProvider.
· src/app/(student)/index.tsx — Dashboard (reads real profile data, honest zeros, Log Out).
· src/app/(student)/planner.tsx — Study Planner (functional — data layer, CRUD, calendar picker, Today/Week/All views, overdue flags, stats, localStorage persistence).
· src/app/(student)/study.tsx — still "Coming soon" placeholder (Dev 2's area).
· src/app/(student)/profile.tsx — Profile screen with Account + Academic + Activation card + Log Out.

Shared UI pieces
· src/components/ui/Card.tsx
· src/components/ui/FormField.tsx
· src/components/ui/PasswordToggle.tsx

Dashboard pieces
· src/features/dashboard/components/GreetingHeader.tsx
· src/features/dashboard/components/GoalCard.tsx
· src/features/dashboard/components/GlanceGrid.tsx
· src/features/dashboard/components/QuickAccessGrid.tsx
· src/features/dashboard/components/ComingUpCard.tsx
· src/features/dashboard/mockData.ts — retains only Quick Access routes now; stats/lecture mocks no longer used on dashboard.

Account and onboarding logic
· src/features/profile/student.ts — shared types and constants.
· src/features/profile/register.ts — registration validation and prototype handler.
· src/features/profile/login.ts — login validation and prototype handler.
· src/features/profile/academicOptions.ts — official five ADUN faculties, levels, semesters.
· src/features/profile/profile-setup.ts — profile and course validation.
· src/features/profile/StudentContext.tsx — implemented: local session state (web localStorage / native in-memory), no passwords stored.

Study Planner (new)
· src/features/study-planner/types.ts — StudyTask, StudyPlannerState.
· src/features/study-planner/validation.ts — input validation, duplicate prevention, normalisers.
· src/features/study-planner/storage.ts — localStorage / in-memory persistence.
· src/features/study-planner/StudyPlannerContext.tsx — provider + useStudyPlanner().
· src/features/study-planner/components/TaskCard.tsx
· src/features/study-planner/components/TaskForm.tsx
· src/features/study-planner/components/CalendarPicker.tsx
· src/features/study-planner/components/DailyView.tsx
· src/features/study-planner/components/WeeklyView.tsx
· src/features/study-planner/components/StatsBar.tsx
· src/features/study-planner/components/EmptyState.tsx
· src/features/study-planner/components/CourseRequiredNotice.tsx

Theme
· src/theme/colors.ts
· src/theme/spacing.ts
· src/theme/radius.ts
· src/theme/typography.ts
· src/theme/ThemeProvider.tsx

---

9. One-paragraph summary if you are in a hurry

ACADAX has a solid custom design foundation, a finished dashboard wired to real local profile data, a complete frontend auth/onboarding flow, an honest activation shell, and a fully functional Study Planner (data layer, task CRUD, custom calendar picker, Today/Week/All views, completed strikethrough, overdue flags, inline delete confirm, localStorage persistence). Batches 4 and 5 and the Study Planner are complete and passing TypeScript with zero errors. The next step on Obi's side is Assignments & Assessments (data shape and implementation plan to be agreed with Dev 2 first). Dev 2's next step is Course Management. After the frontend academic features are built, we finalise the API contract for the future backend, then a real backend with PostgreSQL and secure authentication, then real ₦3,000 payment verification, then Dev 2's larger features (timetable, AI materials, course catalogue, exam preparation).
