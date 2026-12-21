import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/theme';

interface GlanceItem {
  id: string;
  label: string;
  value: number;
  icon: keyof typeof Feather.glyphMap;
  colorToken: 'primary' | 'success' | 'warning';
}

export function GlanceGrid({ data }: { data: GlanceItem[] }) {
  const { colors, typography, spacing, radius } = useTheme();

  return (
    <View style={styles.row}>
      {data.map((item) => {
        const themeColor = colors[item.colorToken];
        
        return (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md }]}>
            <Feather name={item.icon} size={20} color={themeColor} />
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>
              {item.label}
            </Text>
            <Text style={[typography.h2, { color: colors.text, marginTop: spacing.xs }]}>
              {item.value}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    flex: 1,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: 'transparent', 
  },
});