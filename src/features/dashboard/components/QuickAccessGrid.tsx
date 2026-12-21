import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { Card } from '@/components/ui/Card';

// 1. Define the data structure
export interface QuickAccessItem {
  id: string;
  label: string;
  icon: keyof typeof Feather.glyphMap; // This gives us type safety for icon names
}

interface QuickAccessGridProps {
  data: QuickAccessItem[];
  onPressItem?: (id: string) => void; // Optional: to handle clicks later
}

export function QuickAccessGrid({ data, onPressItem }: QuickAccessGridProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={[styles.container, { gap: spacing.sm }]}>
      {data.map((item) => (
        <Pressable 
          key={item.id} 
          style={{ flex: 1 }} 
          onPress={() => onPressItem?.(item.id)}
        >
          <Card
            style={[
              styles.tile,
              { 
                paddingVertical: spacing.lg,
                borderColor: colors.border,
                borderWidth: 1,
              }
            ]}
          >
            <Feather name={item.icon} size={24} color={colors.primary} />
            <Text 
              style={[
                typography.small, 
                { color: colors.text, marginTop: spacing.sm, textAlign: 'center' }
              ]}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </Card>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
});