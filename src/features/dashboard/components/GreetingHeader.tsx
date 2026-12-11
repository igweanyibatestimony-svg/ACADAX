import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export function GreetingHeader() {
  const { colors, typography, spacing } = useTheme();

  return (
    <View style={[styles.container, { marginBottom: spacing.xl }]}>
      <View>
        <Text style={[typography.h1, { color: colors.text }]}>
          Good morning
        </Text>
        <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.xs }]}>
          Ready to make progress today?
        </Text>
      </View>
      
      <View style={[styles.bellContainer, { backgroundColor: colors.surface }]}>
        <Ionicons name="notifications-outline" size={24} color={colors.text} />
        {/* The red notification dot */}
        <View style={[styles.notificationDot, { backgroundColor: colors.danger }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bellContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});