import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../../constants/theme';

type TagVariant = 'must-try' | 'highly-rated' | 'popular' | 'trending' | 'veg' | 'non-veg' | 'open' | 'closed' | 'generic';

interface TagProps {
  label: string;
  variant?: TagVariant;
  style?: ViewStyle;
}

const TAG_COLORS: Record<TagVariant, { bg: string; text: string }> = {
  'must-try': { bg: '#FFF3EC', text: Colors.primary },
  'highly-rated': { bg: '#FEF3C7', text: '#D97706' },
  'popular': { bg: '#EFF6FF', text: '#2563EB' },
  'trending': { bg: '#F0FDF4', text: Colors.vegGreen },
  'veg': { bg: '#DCFCE7', text: Colors.vegGreen },
  'non-veg': { bg: '#FEE2E2', text: Colors.nonVegRed },
  'open': { bg: '#DCFCE7', text: Colors.success },
  'closed': { bg: '#FEE2E2', text: Colors.error },
  'generic': { bg: Colors.border, text: Colors.textSecondary },
};

export function Tag({ label, variant = 'generic', style }: TagProps) {
  const colors = TAG_COLORS[variant];
  return (
    <View style={[styles.tag, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.3,
  },
});
