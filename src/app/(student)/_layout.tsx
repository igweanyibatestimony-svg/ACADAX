import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export default function StudentLayout() {
  const { colors } = useTheme();
  
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64,
          paddingTop: 6,
          paddingBottom: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Home', 
          // The fix is casting 'color' as string here
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color as string} /> 
        }} 
      />
      <Tabs.Screen 
        name="planner" 
        options={{ 
          title: 'Planner', 
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color as string} /> 
        }} 
      />
      <Tabs.Screen 
        name="study" 
        options={{ 
          title: 'Study', 
          tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color as string} /> 
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: 'Profile', 
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color as string} /> 
        }} 
      />
    </Tabs>
  );
}