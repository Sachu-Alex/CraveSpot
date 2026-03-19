import React, { useRef } from 'react';
import { View, Text, Image, StyleSheet, Pressable, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Radius, Shadow, FontSize, FontWeight, Spacing } from '../../constants/theme';
import { TrendingDish } from '../../types';

interface TrendingDishCardProps {
  dish: TrendingDish;
  onPress: () => void;
}

export function TrendingDishCard({ dish, onPress }: TrendingDishCardProps) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }]}>
      <Pressable
        style={styles.card}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, damping: 12 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 12 }).start()}
        accessibilityRole="button"
        accessibilityLabel={`Search for ${dish.name}`}
      >
        <Image source={{ uri: dish.imageUrl }} style={styles.image} resizeMode="cover" />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={styles.gradient} />

        {dish.tag && (
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>{dish.tag}</Text>
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{dish.name}</Text>
          <Text style={styles.meta}>{dish.restaurantCount} places • {dish.priceRange}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginRight: 12,
    ...Shadow.md,
  },
  card: {
    width: 155,
    height: 200,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.card,
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  tagBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    color: Colors.white,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  info: {
    position: 'absolute',
    bottom: 12,
    left: 10,
    right: 10,
  },
  name: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginBottom: 4,
    lineHeight: 20,
  },
  meta: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FontSize.xs,
  },
});
