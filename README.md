# ACADAX

**Academic Productivity & AI Learning Platform for Admiralty University of Nigeria (ADUN) students.**

ACADAX is a student's academic companion — helping students manage courses, lectures, assignments, tests and exams, plan realistic study schedules, organise their own course materials, and get AI help grounded in what they uploaded.

> ⚠️ **Prototype build.** This is a frontend-only prototype. There is no backend, no real authentication, and no real payments yet. See "Prototype vs. Production" below.

---

## Tech Stack

- **React Native** + **Expo SDK 58**
- **Expo Router 58** (file-based routing)
- **TypeScript** (strict)
- **StyleSheet API only** — custom UI built from scratch. No NativeWind, no React Native Paper, no Tamagui.
- **expo-linear-gradient** for brand gradients
- **@expo/vector-icons** (Feather, Ionicons)

---

## Current Feature Status

### ✅ Completed (frontend prototype working)

**Foundation**
- Custom theme system (light/dark, spacing, radius, typography)
- Reusable UI: `Card`, `FormField`, `PasswordToggle`
- 4-tab bottom navigation: Home · Planner · Study · Profile
- Web layout fix (SafeAreaProvider + 100vh)

**Account & Onboarding**
- Register / Login screens with validation + "Continue as local prototype session"
- Academic profile setup: faculty, department, level, session, semester, manual courses
- Local prototype session via `StudentContext` (web localStorage / native in-memory)
- Route guards across auth, onboarding, and student tabs

**Dashboard**
- Real student data (name, profile, course count)
- Honest zeros for stats (no fake numbers)
- Honest "No upcoming lecture yet" empty state
- Log Out

**Profile + Activation Shell**
- Account card + Academic profile summary
- Semester Activation card with honest status badge (inactive / pending / active / expired)
- ₦3,000 fee from `activation.feeNaira`
- "Payment verification not connected yet" honest notice
- No fake unlock button

**Study Planner**
- Full task CRUD with course picker
- Custom inline calendar picker (pure React Native)
- Today / Week / All views
- Completed strikethrough, overdue flags, inline delete confirmation
- Honest stats bar (Pending / Completed)
- Persists via localStorage (web) / in-memory (native)

### 🚧 Placeholder screens
- **Study** tab (`src/app/(student)/study.tsx`) — Dev 2's coordination area (Materials, AI Tutor, Exam Prep)

### ⭕ Not yet started
- Assignments & Assessments (Obi's next task)
- Course Management, Materials & Notebooks, AI Tutor, Exam Prep, Personal & Shared Timetable (Dev 2)
- Preview mode (deferred until main academic features exist)

### 🔒 Backend-dependent (blocked)
- Real authentication (hashed passwords, secure tokens)
- Real ₦3,000 payment verification (Paystack/Flutterwave webhook)
- File uploads, AI provider integration, notifications, admin tools
- Referral commission tracking

---

## Prototype vs. Production

| Feature | Frontend Prototype | Production Ready |
|---|---|---|
| Theme, navigation, UI primitives | ✅ | ✅ |
| Register / Login | ✅ validation + prototype session | 🔒 Needs backend auth |
| Profile setup | ✅ local save | 🔒 Needs backend persistence |
| Dashboard | ✅ wired to local profile | 🔒 Needs real timetable/assignments |
| Activation UI | ✅ honest read-only shell | 🔒 Needs payment verification |
| Study Planner | ✅ fully functional | 🔒 Needs backend sync |
| Assignments | ⭕ Not started | 🔒 Needs backend |
| Timetable / Materials / AI / Exam Prep | ⭕ Not started | 🔒 Needs backend |

---

## Getting Started

### Prerequisites
- Node ≥ 20
- Expo CLI: `npm install -g expo`
- Expo Go app on your phone (or a simulator)

### Install

```bash
npm install
```

Run

```bash
npx expo start
```

If Metro acts up (cache ghosts, "unknown module" errors):

```bash
npx expo start --clear
```

Then press w for web, a for Android, or i for iOS.

Type check

```bash
npx tsc --noEmit
```

Must return 0 errors before any commit.

---

Try the Full Flow (Web)

1. http://localhost:8081/ → redirects to /login
2. Click Create one → register → Continue as local prototype session → /profile-setup
3. Fill faculty, department, level, session (e.g. 2025/2026), semester, add ≥1 course → Save academic profile → Dashboard
4. Dashboard shows real name, real profile info, honest zeros, honest "Coming up"
5. Refresh browser → stays logged in (localStorage)
6. Profile tab → Account, Academic summary, Activation shell
7. Planner tab → Study Planner — add a task with the calendar picker, mark complete (strikethrough), test Today/Week/All views
8. Log Out → /login
9. Login with the same email + any valid-format password → Continue with local prototype session → back to Dashboard with saved data

---

Project Structure

```text
src/
  app/                      Expo Router screens
    _layout.tsx             Root: SafeAreaProvider → ThemeProvider → StudentProvider → Stack
    index.tsx               Guarded entry point
    (auth)/                 register.tsx, login.tsx
    (onboarding)/           profile-setup.tsx
    (student)/
      _layout.tsx           Bottom tabs + guards + StudyPlannerProvider
      index.tsx             Dashboard
      planner.tsx           Study Planner
      study.tsx             Placeholder (Dev 2)
      profile.tsx           Account + Academic + Activation shell
  components/ui/            Card, FormField, PasswordToggle
  features/
    dashboard/              GreetingHeader, GoalCard, GlanceGrid, QuickAccessGrid, ComingUpCard, mockData
    profile/                student.ts, register.ts, login.ts, academicOptions.ts, profile-setup.ts, StudentContext.tsx
    study-planner/          types, validation, storage, StudyPlannerContext, components/*
  theme/                    colors, spacing, radius, typography, ThemeProvider
  types/
```

---

Documentation

· docs/PROJECT_GUIDE.md — full narrative of the product, rules, and progress
· docs/TECHNICAL_DECISIONS.md — why the code looks the way it does
· CHANGELOG.md — chronological record of changes
· docs/ACADAX_Product_Features_and_Developer_Assignments.pdf — original product scope and ownership

---

Team

· Obi (Developer 1) — Home Dashboard, Account & Onboarding, Study Planner, Assignments & Assessments
· Dev 2 — Personal & Shared Timetable, Academic Materials & AI Tutor, Course Management, Exam Preparation
· Shared later — Semester activation & payments, referral commissions, notifications, admin tools, testing and release

---

Product Rules (Must Follow)

1. Never invent academic data — no fake lectures, courses, deadlines, or exam details. Show honest empty states.
2. Students enter their own courses — no pre-filled sample courses, no fixed catalogue.
3. Personal timetable is manual — venue/location is not part of the form.
4. Notebooks private by default — sharing must be an explicit action.
5. Shared timetable suggestions are not official — only authorised verification can change official info; one student's report cannot cancel a class for everyone.
6. No fake login — never store plain-text passwords.
7. No fake payment unlock — a student cannot unlock premium access by clicking a button or editing local storage.
8. Ready for 3,000+ students — clean structure so a real backend can plug in without rewriting.
9. TypeScript must stay happy — npx tsc --noEmit must pass with 0 errors before any commit.

---

Next Steps

1. Assignments & Assessments (Obi) — data shape and implementation plan to agree with Dev 2 first
2. Course Management (Dev 2) — verified course suggestions
3. API Contract (Batch 6) — deferred until frontend academic features are defined
4. Real Backend + PostgreSQL (Batch 7)
5. Real ₦3,000 Payment Verification (Batch 8)
6. Dev 2's larger features (Batch 9+) — Timetable, Materials, AI Tutor, Exam Prep

---

License

Private project — Admiralty University of Nigeria (ADUN) academic companion.
