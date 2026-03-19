import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius } from '../../constants/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonBox({ width = '100%', height = 16, borderRadius = Radius.sm, style }: SkeletonProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: Colors.skeleton, opacity },
        style,
      ]}
    />
  );
}

export function RestaurantCardSkeleton() {
  return (
    <View style={styles.card}>
      <SkeletonBox width="100%" height={180} borderRadius={Radius.lg} />
      <View style={styles.body}>
        <SkeletonBox width="70%" height={18} style={{ marginBottom: 8 }} />
        <SkeletonBox width="50%" height={14} style={{ marginBottom: 8 }} />
        <View style={styles.row}>
          <SkeletonBox width={60} height={14} />
          <SkeletonBox width={60} height={14} />
        </View>
      </View>
    </View>
  );
}

export function TrendingDishSkeleton() {
  return (
    <View style={styles.trendingCard}>
      <SkeletonBox width={140} height={100} borderRadius={Radius.md} />
      <SkeletonBox width={100} height={14} style={{ marginTop: 8, marginBottom: 4 }} />
      <SkeletonBox width={70} height={12} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    marginBottom: 16,
    overflow: 'hidden',
  },
  body: {
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  trendingCard: {
    width: 150,
    marginRight: 12,
  },
});
