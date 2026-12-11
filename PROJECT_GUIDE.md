ACADAX — Project Guide & Progress Log

1. Product Overview

ACADAX is an academic productivity and AI learning platform for Admiralty University of Nigeria (ADUN) students.

· Tech Stack: React Native, Expo SDK 58, Expo Router 58, TypeScript.
· UI Architecture: Custom UI built entirely from scratch using React Native's StyleSheet API. No external UI libraries (No NativeWind, Paper, or Tamagui).
· Feature Ownership: Obi (Dashboard, Account, Study Planner, Assignments) | Dev 2 (Timetable, AI Tutor/Materials, Course Mgmt, Exam Prep).

2. The Foundation (Completed ✅)

We successfully stripped the default Expo starter template and built a robust, type-safe foundation.

A. Theme System (src/theme/)

We built a centralized theme system that supports automatic Light and Dark mode switching.

· colors.ts: Defines lightColors and darkColors. Primary brand color is purple (#6D3AE8 light / #7B4EFF dark) with deep navy and off-white backgrounds.
· spacing.ts: A consistent 4/8/12/16/24/32 spacing scale.
· radius.ts: Standardized border radii (8, 12, 16, 20, pill).
· typography.ts: Standardized font sizes and weights (h1, h2, h3, body, caption).
· ThemeProvider.tsx: A React Context wrapper that listens to the device's color scheme and exposes the theme via the useTheme() hook.

B. Navigation Shell (src/app/)

· Root Layout (_layout.tsx): Wraps the app in the ThemeProvider and uses an Expo Router <Stack>.
· Redirect (index.tsx): Automatically redirects the user to the (student) route group upon launch.
· Student Tabs ((student)/_layout.tsx): A bottom tab navigator with 4 tabs: Home (Dashboard), Planner, Study, and Profile. Uses real Ionicons (downloaded via @expo/vector-icons).
· Placeholder Screens: Created planner.tsx, study.tsx, and profile.tsx so the tabs function without breaking.

C. Reusable UI Components (src/components/ui/)

· Card.tsx: A foundational wrapper component that automatically applies the correct background color, border radius, and padding based on the active theme.

3. The Student Dashboard (In Progress 🚧)

We are currently building Obi's first major feature: the Home Dashboard.

Components Built (src/features/dashboard/components/):

1. GreetingHeader.tsx: Displays "Good morning" and "Ready to make progress today?" with a notification bell icon and a red notification dot.
2. GoalCard.tsx: The purple "Your semester goal" hero card. Utilizes expo-linear-gradient to create the fade from purple to blue, matching the design screenshot perfectly.

Next Steps (To be completed):

1. Create the "Today at a glance" grid (GlanceGrid.tsx) — 3 square cards for Lectures, Tasks, and Study sessions.
2. Create the "Quick access" grid (QuickAccessGrid.tsx) — 4 buttons for Timetable, Materials, Assignments, and AI Tutor.
3. Create the "Coming up" card (ComingUpCard.tsx) — A horizontal card showing the next lecture.
4. Add all three to src/app/(student)/index.tsx and verify the layout matches the design.

4. Critical Rules & Conventions

As per the product requirements, these rules must be followed during development:

· No Invented Data: Never invent lectures, course information, assignment deadlines, or exam details. (Dashboard components should accept props or use empty states until real data is wired up).
· Privacy First: Academic notebooks are private by default. Sharing must be an explicit action.
· Timetable Verification: Community timetable suggestions are not official until verified. One student's report cannot cancel a class for everyone.
· Strict Typing: Always ensure npx tsc --noEmit runs with zero errors before pushing or merging code.