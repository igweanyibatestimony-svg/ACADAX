import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export function GoalCard() {
  const { colors, typography, spacing, radius } = useTheme();

  return (
    <LinearGradient
      colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.xl }]}
    >
      <View style={styles.contentRow}>
        <View style={[styles.iconBox, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Ionicons name="school" size={24} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={[typography.bodyStrong, { color: '#FFFFFF', marginBottom: spacing.xs }]}>
            Your semester goal
          </Text>
          <Text style={[typography.caption, { color: 'rgba(255,255,255,0.9)' }]}>
            Stay on track this semester.
          </Text>
        </View>
        <View style={styles.linkRow}>
          <Text style={[typography.small, { color: '#FFFFFF', fontWeight: 'bold' }]}>
            View plan
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});