ACADAX — Technical Changelog & Architecture Decisions

This document explains the technical decisions we made while building the Dashboard, the Account & Onboarding frontend prototype, and the Study Planner. It explains why the code looks the way it does, what is real, what is only a prototype, and what still needs fixing.

---

Decision 1: Data-Driven Components (Props vs. Hardcoding)

What we did: Instead of writing three separate <Card> components for the Glance Grid, we created GlanceGrid and passed it an array of data (data={[...]}).

Why:

· Reusability: If you want to add a 4th metric later, you just add an object to the array.
· Real Data Ready: When you connect your database, you will fetch an array of stats from the server and pass it directly into this component.
· Strict Typing: We created the GlanceItem and QuickAccessItem interfaces. TypeScript throws an error if you try to pass a label without a value.

---

Decision 2: Type-Safe Icons (keyof typeof Feather.glyphMap)

What we did: In QuickAccessGrid, we typed the icon prop strictly using keyof typeof Feather.glyphMap.

Why: Without this, you could pass icon="calendar-blah" and the app would crash. With this, TypeScript autocompletes all available Feather icons.

---

Decision 3: Semantic Color Tokens

What we did: In GlanceGrid, instead of hardcoding #22C55E for green, we made the data accept colorToken: 'success'. Then the component does colors[item.colorToken].

Why: This guarantees Dark Mode compatibility. Change the brand green once in theme/colors.ts, every component updates.

---

Decision 4: The Left Purple Accent in ComingUpCard

What we did: Used position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 for the purple line, and added overflow: 'hidden' to the Card.

Why: borderLeftWidth: 4 would curve with the border radius and look ugly. Absolute positioning inside a hidden container keeps the line straight and flush.

---

Decision 5: Touch Feedback (Pressable)

What we did: Wrapped QuickAccessGrid cards in a <Pressable>.

Why: Cards are buttons. Pressable handles clicks (onPressItem) and allows easy haptic/opacity feedback later.

---

Decision 6: Avoiding "Magic Numbers" (Spacing System)

What we did: Used marginTop: spacing.xl, paddingVertical: spacing.lg, gap: spacing.sm.

Why: No random marginTop: 24. Global adjustment via theme tokens keeps the rhythm graceful.

---

Decision 7: Web Layout & Tab Bar Visibility

What we did: Wrapped root _layout.tsx in SafeAreaProvider and applied height: '100vh' for web. Removed fixed height from tabBarStyle in (student)/_layout.tsx.

Why: On web, React Native sometimes fails to calculate viewport height, pushing the tab bar off-screen. 100vh fixes that. Auto-sizing the tab bar prevents text clipping.

---

Decision 8: Gradients vs. Solid Colors

What we did: Used expo-linear-gradient for the GoalCard.

Why: ACADAX's brand relies on a purple-to-blue transition. Standard <View> doesn't support gradients natively. expo-linear-gradient gives pixel-perfect control.

---

Decision 9: Separating Screens (.tsx) from Logic (.ts)

What we did: Visual screens live in src/app/**/*.tsx; validation/data logic in src/features/profile/*.ts with no JSX.

Why:

· React Native screens contain JSX → .tsx.
· Logic files are pure TypeScript → .ts (cannot contain JSX).
· Learned the hard way: pasting screen JSX into register.ts caused 496 errors.
· Future backend integration is cleaner: screens won't need rewriting when the real API replaces prototype functions.

---

Decision 10: Reusable Form Components

What we did: Moved FormField and PasswordToggle into src/components/ui/ and reused them in register + login.

Why:

· Avoids duplicate form UI code.
· Consistent styling and validation error presentation.
· Theme tokens only → automatic dark/light mode.
· FormField forwards a TextInputInstance ref for field-to-field focus chaining.

---

Decision 11: Keeping Account, Academic Profile and Activation Separate

What we did: In student.ts, defined three separate concepts:

· StudentAccount — identity only. No password.
· AcademicProfile — faculty, department, level, session, semester.
· SemesterActivation — subscription status, fee, expiry, payment verification status.

Why:

· Different business concepts changing for different reasons.
· Payments and activation will be added later; separation prevents reshaping account/profile models.
· Supports honest product rules: no premium unlock from a local click.

---

Decision 12: Honest Prototype Authentication (BACKEND_NOT_CONNECTED)

What we did: Registration and login validate input, then call registerStudentPrototype / loginStudentPrototype. These never store passwords, never claim success, and return a clear BACKEND_NOT_CONNECTED result.

Why:

· No backend exists yet. Pretending login works would violate product requirements.
· AuthResult union is designed so future server calls replace prototype functions without changing screens.
· No password stored anywhere on device.

---

Decision 13: Official ADUN Faculties as a Single Source of Truth

What we did: academicOptions.ts with the five official ADUN faculties (FOS, FOL, FEET, FMS, FAMSS).

Why:

· Avoids inventing faculty lists.
· Easily updatable when the university's official list changes.
· Faculty union derived from the array → updating one place updates types.

---

Decision 14: Manual Course Entry with Duplicate Prevention

What we did: In profile-setup.ts:

· Course code, title, units required.
· Units positive whole number.
· normalizeCourseCode trims/uppercases → COS 101 and cos 101 count as same.
· Duplicates rejected.
· Add/remove before finishing.
· No pre-filled samples, no artificial limit.

Why:

· Product rule: students enter real courses, no fixed catalogue.
· Prevents subtle duplicates that would confuse dashboard/timetable/planner later.
· Reusable structure powers future features.

---

Decision 15: Academic Session Validation (YYYY/YYYY + Consecutive Years)

What we did: Session starts empty, validated in validateProfileSetup.

· Must match YYYY/YYYY.
· Second year = first + 1 (e.g., 2025/2026 valid, 2025/2027 invalid).

Why: No hardcoded defaults. Student must enter their real session.

---

Decision 16: Typed Routes and Route Groups

What we did: Understood that route groups (auth) and (onboarding) don't appear in URLs. Real routes: /register, /login, /profile-setup.

Why:

· /login initially errored because src/app/(auth)/login.tsx didn't exist yet.
· Temporarily used href={"/login" as Href} until the route existed.
· Once files exist, typed routes recognize them and the cast can be removed.

---

Decision 17: TextInputInstance Refs for Focus Chaining

What we did: Typed refs as TextInputInstance instead of TextInput.

Why:

· This RN version needs TextInputInstance for .focus().
· Prevents Property 'focus' does not exist on type 'TextInput'.
· Enables clean next-field focus flow with onSubmitEditing.

---

Decision 18: Mobile/Web Friendly Form Layout

What we did: Wrapped form screens in SafeAreaView → KeyboardAvoidingView → ScrollView with a centered maxWidth: 480 content wrapper.

Why: Safe area, keyboard, scrollability on small screens, readable on wide web.

---

Decision 19: Local Prototype Session (Batch 4 — Option B Chosen)

What we did: Built StudentContext.tsx — a local prototype session manager that:

· Holds account, profile, courses, activation, isAuthenticated separately.
· Persists to web localStorage (acadax_local_student_state_v1) and falls back to in-memory storage on native (cleared on app restart).
· Never stores passwords.
· Exposes continueAsPrototypeSession, saveAcademicProfile, logout.
· logout() keeps the local draft (so you can resume login tests) but sets isAuthenticated: false.

Why:

· We chose Option B for the prototype flow: register/login keep their honest "no backend yet" notice, but also offer an explicit, clearly labelled "Continue as local prototype session" button.
· This makes the whole flow testable end-to-end (register → profile setup → dashboard → logout → login).
· Creates a draft account from name/email only. Never claims secure authentication. Never stores a password.
· StudentProvider is now wrapped in src/app/_layout.tsx inside ThemeProvider and SafeAreaProvider.

---

Decision 20: Polish and Feedback Iteration

(unchanged from before — the polish work on profile-setup remains valid)

---

Decision 21: Route Guards (Batch 4)

What we did: Added route guards across the app:

· (student)/_layout.tsx:
  · !isHydrated → spinner.
  · !isAuthenticated → <Redirect href="/login" />.
  · !profile → <Redirect href="/profile-setup" />.
· login.tsx and register.tsx:
  · !isHydrated → spinner.
  · isAuthenticated && profile → /(student).
  · isAuthenticated && !profile → /profile-setup.
· profile-setup.tsx:
  · !isHydrated → spinner.
  · !isAuthenticated → /login.
  · profile already exists → /(student).
· All guards placed after all hooks (React Rules of Hooks).

Why:

· The app now knows what state the user is in and can't be navigated into invalid states.
· Prevents redirect loops: each screen has a clear "next destination" based on state.
· Guards are reading from StudentContext, so they respond correctly after hydration.

---

Decision 22: Dashboard Wired to Real Student Data (Batch 4)

What we did:

· src/app/(student)/index.tsx now reads account, profile, courses, logout from useStudent().
· Removed fake stats (2, 1, 1) → replaced with honest zeros for Lectures, Tasks, Study sessions.
· Replaced fake CSC 201 lecture with an honest empty state: title "No upcoming lecture yet", subtitle "Your next lecture will appear here once your timetable is added."
· Added a Log Out button that calls logout() and routes to /login.
· QuickAccessGrid now navigates using router.push.

Why:

· Follows the product rule: never invent academic data.
· Dashboard now demonstrates the honest end state when real data hasn't arrived yet.
· Wiring through StudentContext means when the backend is added, the dashboard updates automatically without UI changes.

---

Decision 23: Profile Screen with Honest Activation Shell (Batch 5)

What we did: Rebuilt src/app/(student)/profile.tsx:

· Account card: real account.fullName and account.email.
· Academic Profile summary: faculty, department, level, semester, session, course count — from real profile and courses.
· Semester Activation card:
  · Status badge with 4 honest states: inactive, pending_verification, active, expired.
  · Fee displayed from activation.feeNaira (₦3,000), not hardcoded.
  · Benefits list (what activation unlocks).
  · Expiry date shown only if active.
  · Honest notice: "Payment verification is not connected yet. Activation cannot be unlocked until the backend verifies a real payment."
· No unlock button, no local-storage toggle, no fake payment success.
· Log Out button included.
· profile.tsx is placed inside src/app/(student)/ (not in features/), which is where the tab renders.

Why:

· Product rule: no fake payment unlock.
· Activation UI is a read-only shell until Batch 6–8 (backend + payment verification).
· Status comes from the SemesterActivation type that was designed upfront — no reshaping needed later.

---

Decision 24: Study Planner Is Its Own Feature Module

What we did: Built the Study Planner as a self-contained feature folder src/features/study-planner/ with its own:

· types.ts — StudyTask, StudyPlannerState, StudyTaskPriority, StudyTaskStatus, createEmptyStudyPlannerState.
· validation.ts — validateStudyTaskInput, normaliseTitle, hasErrors, duplicate prevention.
· storage.ts — loadStudyPlanner, persistStudyPlanner.
· StudyPlannerContext.tsx — StudyPlannerProvider, useStudyPlanner().

Why:

· Mirrors the StudentContext pattern (separate context, separate storage key, separate provider) so the feature can be lifted out, replaced, or synced with a backend later without touching other features.
· Keeps planner.tsx purely as a screen — all state and persistence logic lives in the feature folder.
· StudyPlannerProvider is wrapped inside (student)/_layout.tsx under the existing guards, so it is only mounted for authenticated students with a profile.

---

Decision 25: Study Tasks Belong to Real Registered Courses

What we did: Every StudyTask stores both courseId and courseCode:

· courseId references Course.id from profile-setup.
· courseCode is denormalised (e.g. "COS 101") so TaskCard can display it without looking up the course list on every render.

Why:

· Product rule: never invent courses. Every study task must attach to a course the student actually registered.
· Denormalising courseCode keeps rendering fast and keeps the task self-describing if the course list ever changes.
· If courses.length === 0, the Planner shows a CourseRequiredNotice — no way to create an orphan task.

---

Decision 26: Custom Inline Calendar Picker (No New Packages)

What we did: Built CalendarPicker.tsx in pure React Native:

· Month navigation (prev / next)
· Weekday header row
· 7-column day grid
· Highlights today (primary border) and selected date (filled primary)
· Tapping a day calls onChange(date) with "YYYY-MM-DD" and closes the calendar

Why:

· We are offline and cannot install a date-picker library.
· A custom calendar matches the theme tokens (colors, spacing, radius) automatically — no fighting a third-party style system.
· Keeps the data format consistent (YYYY-MM-DD) with the rest of the Study Planner validation.
· The field now shows a clickable "Select a date" row with a calendar icon — far more discoverable than typing a date string.

---

Decision 27: Task Status — Completed Strikethrough and Overdue Flags

What we did:

· Completed tasks: title and description get textDecorationLine: "line-through" and muted textDecorationColor: colors.textMuted. The checkbox fills with colors.success and shows a check icon.
· Overdue flag: a task is overdue when status === "pending" and scheduledDate < today. Overdue tasks get:
  · a reddish border (${colors.danger}55)
  · the date text turns red
  · a small "Overdue" chip with an alert-triangle icon
· Delete confirmation: tapping the trash icon reveals an inline "Delete this task? Cancel / Delete" row inside the card — no modal, no third-party confirm dialog.
· StatsBar: counts of Pending and Completed tasks shown at the top of the Planner. Hidden when there are zero tasks.
· Today / Week / All views: DailyView shows only today's tasks sorted by time then priority; WeeklyView groups by day (Mon → Sun); All shows the full sorted list.

Why:

· Completed strikethrough gives immediate visual feedback that the student finished the task.
· Overdue flagging is honest: the app never silently hides or reschedules a task the student missed.
· Inline delete confirmation avoids accidental deletions without a modal package.
· Three views give the student both "what do I do now" (Today) and "what does my week look like" (Week) without overwhelming them.
· Honest stats (Pending / Completed) — no invented numbers, no fake progress percentages.

---

Current Limitations (Things to fix later)

· No backend, no real authentication, no payments. Registration and login do not create accounts; profile setup and study tasks save only locally via localStorage (web) or in-memory (native). No password is stored.
· Local prototype session is not secure auth. It's for demonstration and testing only. Real authentication with server-side hashing, tokens, and expo-secure-store belongs to Batch 7.
· Activation cannot be unlocked. The screen shows status, fee, benefits, and an honest notice — but there's no real unlock path until backend payment verification exists (Batch 8).
· Study Planner does not sync across devices. It persists on the current device only (web localStorage / native in-memory). Real sync requires the backend.
· Study Planner does not send notifications. Reminders for study tasks are deferred — they depend on the shared notification system (backend-dependent).
· Study Planner does not link to assignments or timetable yet. Future integration:
  · Assignments may reference a study task or vice versa.
  · Timetable may suggest study sessions around lecture times.
  · These links are deferred until Assignments and Timetable exist.
· Study tab is still "Coming soon". Dev 2 owns Materials / AI Tutor / Exam Prep coordination for that screen.
· Assignments & Assessments not yet built. Next in Obi's scope.
· Dashboard stats and "Coming up" are still honest zeros / empty states. They will show real data once Timetable and Assignments exist and are wired in. (Study Planner already produces real data that could be wired to "Study sessions" — see future work.)
· Typed route casts ("/login" as Href, "/register" as Href) can be removed once Expo Router fully recognizes all routes; currently left as a safety net.
· Future backend work: Secure authentication with hashed passwords on the server, secure token storage, server-side validation, real PostgreSQL persistence, real ₦3,000 payment verification via backend webhook, architecture ready for 3,000+ students.


---

Audit & Reliability Pass — 2026-12-22

What changed:
- Added GitHub Actions CI to install locked dependencies, run `npx tsc --noEmit`, and run the existing lint command on pushes to main/audit-and-bug-fixes and pull requests into main.
- Reworked StudentContext mutations to calculate updates from the latest state held in a ref, avoiding stale render snapshots overwriting newer profile/course changes.
- Reworked StudyPlannerContext mutations the same way so quick task additions, edits, status changes and deletions do not replace one another using stale state.
- The Planner now waits for persisted tasks to hydrate before displaying controls, preventing a new task from being saved over data that is still loading.
- Planner day and week calculations now use local calendar dates rather than UTC ISO date slices, avoiding off-by-one-day behaviour in some time zones.
- Study-task date validation now rejects impossible calendar dates, not just strings that match YYYY-MM-DD.
- Study-task duration and course credit-unit inputs now reject non-digit formats instead of allowing parseInt/Number coercion to silently accept partial or alternate numeric notation.
- Removed an unused StudentContext import from the pure profile/course validation module to avoid an unnecessary module dependency.

Validation:
- Baseline CI passed before source changes.
- CI runs after the reliability changes are being checked; only completed successful runs are considered verified.
- This pass does not add backend authentication, cloud persistence, payments, or official ADUN course data.
