import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { Card } from '@/components/ui/Card';

interface ComingUpCardProps {
  title: string;
  time: string;
  icon?: keyof typeof Feather.glyphMap;
}

export function ComingUpCard({ title, time, icon = 'calendar' }: ComingUpCardProps) {
  const { colors, spacing, typography, radius } = useTheme();

  return (
    <Card
      style={[
        styles.card,
        { 
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          padding: spacing.md,
          borderRadius: radius.md,
        }
      ]}
    >
      {/* The thick purple line on the left */}
      <View style={[styles.leftAccent, { backgroundColor: colors.primary }]} />

      {/* The Icon Box */}
      <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}15`, borderRadius: radius.sm }]}>
        <Feather name={icon} size={20} color={colors.primary} />
      </View>

      {/* The Text Content */}
      <View style={styles.textContainer}>
        <Text style={[typography.bodyStrong, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
          {time}
        </Text>
      </View>

      {/* The Right Arrow */}
      <Feather name="chevron-right" size={20} color={colors.textMuted} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden', // Ensures the left accent line respects the border radius
  },
  leftAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  iconContainer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8, // Pushes it slightly away from the left accent line
  },
  textContainer: {
    flex: 1, // Takes up all remaining space, pushing the chevron to the right
    marginLeft: 12,
  },
});