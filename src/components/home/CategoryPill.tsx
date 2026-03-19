import React, { useRef } from 'react';
import { Text, StyleSheet, Animated, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { DishCategory } from '../../types';

interface CategoryPillProps {
  category: DishCategory;
  isSelected: boolean;
  onPress: () => void;
}

export function CategoryPill({ category, isSelected, onPress }: CategoryPillProps) {
  const scale = useRef(new Animated.Value(1)).current;

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, damping: 12 }).start();
  }
  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 12 }).start();
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={[styles.pill, isSelected && styles.selected]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={category.name}
        accessibilityState={{ selected: isSelected }}
      >
        <Ionicons
          name={category.icon as any}
          size={18}
          color={isSelected ? Colors.white : Colors.primary}
        />
        <Text style={[styles.label, isSelected && styles.labelSelected]}>
          {category.name}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary + '40',
    marginRight: Spacing.sm,
    ...Shadow.sm,
  },
  selected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  labelSelected: {
    color: Colors.white,
  },
});
