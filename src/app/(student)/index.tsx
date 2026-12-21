import React from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useStudent } from '@/features/profile/StudentContext';

import { GreetingHeader } from '@/features/dashboard/components/GreetingHeader';
import { GoalCard } from '@/features/dashboard/components/GoalCard';
import { GlanceGrid } from '@/features/dashboard/components/GlanceGrid';
import { QuickAccessGrid } from '@/features/dashboard/components/QuickAccessGrid';
import { ComingUpCard } from '@/features/dashboard/components/ComingUpCard';

import { MOCK_QUICK_ACCESS } from '@/features/dashboard/mockData';

export default function DashboardScreen() {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();
  const { account, profile, courses, logout } = useStudent();

  // Honest zero stats — never invent data
const glanceData = [
  { id: '1', label: 'Lectures', value: 0, icon: 'calendar' as any, colorToken: 'primary' as const },
  { id: '2', label: 'Tasks', value: 0, icon: 'check-circle' as any, colorToken: 'success' as const },
  { id: '3', label: 'Study sessions', value: 0, icon: 'clock' as any, colorToken: 'warning' as const },
];

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        <GreetingHeader />

        {/* Real student info from context */}
        {account && (
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.h3, { color: colors.text }]}>
              {account.fullName}
            </Text>
            {profile && (
              <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
                {profile.faculty} · {profile.department} · {profile.level} Level · {profile.semester} Semester · {profile.academicSession}
              </Text>
            )}
            {courses && courses.length > 0 && (
              <Text style={[typography.small, { color: colors.textMuted, marginTop: 2 }]}>
                {courses.length} {courses.length === 1 ? 'course' : 'courses'} registered
              </Text>
            )}
          </View>
        )}

        <GoalCard />

        <Text style={[typography.h3, { color: colors.text, marginBottom: spacing.md }]}>
          Today at a glance
        </Text>
        <GlanceGrid data={glanceData} />

        <Text style={[typography.h3, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md }]}>
          Quick access
        </Text>
        <QuickAccessGrid 
          data={MOCK_QUICK_ACCESS as any} 
          onPressItem={(route) => router.push(route as any)} 
        />

        <Text style={[typography.h3, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md }]}>
          Coming up
        </Text>
        <ComingUpCard 
          title="No upcoming lecture yet" 
          time="Your next lecture will appear here once your timetable is added."
        />

        {/* Log Out Button */}
        <Pressable
          onPress={handleLogout}
          accessibilityRole="button"
          style={({ pressed }) => ({
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 12,
            paddingVertical: spacing.md,
            alignItems: 'center',
            marginTop: spacing.xl,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={[typography.bodyStrong, { color: colors.danger }]}>
            Log Out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
});