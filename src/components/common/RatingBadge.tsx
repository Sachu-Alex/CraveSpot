import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../constants/theme';

interface RatingBadgeProps {
  rating: number;
  count?: number;
  compact?: boolean;
}

export function RatingBadge({ rating, count, compact = false }: RatingBadgeProps) {
  const color = rating >= 4.5 ? Colors.success : rating >= 4.0 ? Colors.accent : Colors.warning;

  return (
    <View style={[styles.container, { backgroundColor: color + '20' }]}>
      <Ionicons name="star" size={compact ? 10 : 12} color={color} />
      <Text style={[styles.rating, { color }]}>{rating.toFixed(1)}</Text>
      {!compact && count != null && (
        <Text style={styles.count}>({count > 999 ? `${(count / 1000).toFixed(1)}k` : count})</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  rating: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  count: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
