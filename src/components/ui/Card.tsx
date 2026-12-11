import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '@/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'primary';
}

export function Card({ children, style, variant = 'default' }: CardProps) {
  const { colors, radius, spacing } = useTheme();
  const isPrimary = variant === 'primary';

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: isPrimary ? colors.primary : colors.surface,
          borderRadius: radius.lg,
          padding: spacing.lg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ base: {} });