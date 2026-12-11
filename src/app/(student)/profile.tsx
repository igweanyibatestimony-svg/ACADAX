import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export default function Screen() {
  const { colors, typography } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Text style={[typography.h1, { color: colors.text }]}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, padding: 24, justifyContent: 'center' } });