import React, { useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, Shadow, FontSize, FontWeight } from '../../constants/theme';
import { Restaurant } from '../../types';
import { RatingBadge } from './RatingBadge';
import { Tag } from './Tag';
import { useFavoritesStore } from '../../store/favoritesStore';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: () => void;
  dishQuery?: string;
  style?: any;
}

export function RestaurantCard({ restaurant, onPress, dishQuery, style }: RestaurantCardProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const fav = isFavorite(restaurant.id);

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, damping: 15, stiffness: 400 }).start();
  }
  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 15, stiffness: 300 }).start();
  }

  const rankPercent = restaurant.rankScore != null ? Math.round(restaurant.rankScore * 100) : null;

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
        accessibilityRole="button"
        accessibilityLabel={`${restaurant.name}, rated ${restaurant.rating}`}
      >
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri: restaurant.imageUrl ?? 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600',
            }}
            style={styles.image}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.6)']}
            style={styles.gradient}
          />

          {/* Open/Closed badge */}
          <View style={styles.openBadge}>
            <Tag
              label={restaurant.isOpen ? 'Open' : 'Closed'}
              variant={restaurant.isOpen ? 'open' : 'closed'}
            />
          </View>

          {/* Favorite button */}
          <TouchableOpacity
            style={styles.favBtn}
            onPress={() => toggleFavorite(restaurant)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={fav ? 'Remove from favorites' : 'Add to favorites'}
            accessibilityRole="button"
          >
            <Ionicons
              name={fav ? 'heart' : 'heart-outline'}
              size={22}
              color={fav ? Colors.error : Colors.white}
            />
          </TouchableOpacity>

          {/* Rank score tag */}
          {rankPercent != null && rankPercent > 70 && (
            <View style={styles.rankBadge}>
              <Ionicons name="flame" size={12} color={Colors.white} />
              <Text style={styles.rankText}>{rankPercent}% match</Text>
            </View>
          )}
        </View>

        {/* Body */}
        <View style={styles.body}>
          <View style={styles.row}>
            <Text style={styles.name} numberOfLines={1}>{restaurant.name}</Text>
            <RatingBadge rating={restaurant.rating} count={restaurant.userRatingsTotal} />
          </View>

          {/* Dish highlight */}
          {restaurant.dishHighlight && (
            <View style={styles.highlightRow}>
              <Ionicons name="sparkles" size={13} color={Colors.primary} />
              <Text style={styles.highlight} numberOfLines={1}>{restaurant.dishHighlight}</Text>
            </View>
          )}

          {/* Distance + price */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={13} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{restaurant.distanceText}</Text>
            </View>
            {restaurant.priceLevel != null && (
              <View style={styles.metaItem}>
                <Text style={styles.metaText}>
                  {'₹'.repeat(restaurant.priceLevel)}
                </Text>
              </View>
            )}
            {restaurant.dishMentions != null && restaurant.dishMentions > 0 && (
              <View style={styles.metaItem}>
                <Ionicons name="chatbubble-outline" size={13} color={Colors.textSecondary} />
                <Text style={styles.metaText}>{restaurant.dishMentions} mentions</Text>
              </View>
            )}
          </View>

          {/* Must try chips */}
          {restaurant.mustTryItems && restaurant.mustTryItems.length > 0 && (
            <View style={styles.mustTryRow}>
              {restaurant.mustTryItems.slice(0, 2).map((item) => (
                <Tag
                  key={item.name}
                  label={item.name}
                  variant={item.tag as any}
                  style={{ marginRight: 4 }}
                />
              ))}
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
    borderRadius: Radius.xl,
    ...Shadow.md,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 185,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  openBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  favBtn: {
    position: 'absolute',
    top: 8,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: Radius.full,
    padding: 6,
  },
  rankBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 3,
  },
  rankText: {
    color: Colors.white,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  body: {
    padding: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  name: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginRight: 8,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  highlight: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  mustTryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
});
