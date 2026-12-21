import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export function GreetingHeader() {
  const { colors, typography, spacing } = useTheme();

  return (
    <View style={[styles.container, { marginBottom: spacing.xl }]}>
      
      {/* Brand Row: Logo + App Name */}
      <View style={styles.brandRow}>
        <Image 
          source={require('../../../../assets/images/logo.png')} 
          style={styles.logo} 
          contentFit="contain"
        />
        <Text style={[typography.h2, { color: colors.text, marginLeft: spacing.sm, fontWeight: '800', letterSpacing: 1 }]}>
          ACADAX
        </Text>
      </View>

      {/* Greeting Text */}
      <View style={{ marginTop: spacing.lg }}>
        <Text style={[typography.h1, { color: colors.text }]}>
          Good morning
        </Text>
        <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.xs }]}>
          Ready to make progress today?
        </Text>
      </View>
      
      {/* Notification Bell (Absolute positioned to top right) */}
      <View style={[styles.bellContainer, { backgroundColor: colors.surface }]}>
        <Ionicons name="notifications-outline" size={24} color={colors.text} />
        <View style={[styles.notificationDot, { backgroundColor: colors.danger }]} />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  bellContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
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