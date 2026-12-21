import { Tabs, Redirect, Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme';
import { useStudent } from '@/features/profile/StudentContext';
import { StudyPlannerProvider } from '@/features/study-planner/StudyPlannerContext';

export default function StudentLayout() {
  const { colors } = useTheme();
  const { isHydrated, isAuthenticated, profile } = useStudent();

  if (!isHydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!isAuthenticated) return <Redirect href={'/login' as Href} />;
  if (!profile) return <Redirect href={'/profile-setup' as Href} />;

  return (
    <StudyPlannerProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            paddingTop: 8,
            paddingBottom: 8,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color as string} /> }} />
        <Tabs.Screen name="planner" options={{ title: 'Planner', tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color as string} /> }} />
        <Tabs.Screen name="study" options={{ title: 'Study', tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color as string} /> }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color as string} /> }} />
        <Tabs.Screen name="courses" options={{ href: null }} />
    </Tabs>
    </StudyPlannerProvider>
  );
}