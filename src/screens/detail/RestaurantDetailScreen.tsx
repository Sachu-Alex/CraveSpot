import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  StatusBar,
  Linking,
  FlatList,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { Restaurant, Review, MustTryItem } from '../../types';
import { RatingBadge } from '../../components/common/RatingBadge';
import { Tag } from '../../components/common/Tag';
import { useFavoritesStore } from '../../store/favoritesStore';

const { width } = Dimensions.get('window');
const HEADER_HEIGHT = 280;

interface DetailScreenProps {
  navigation: any;
  route: { params: { restaurant: Restaurant; dishQuery?: string } };
}

export function RestaurantDetailScreen({ navigation, route }: DetailScreenProps) {
  const { restaurant, dishQuery } = route.params;
  const scrollY = useRef(new Animated.Value(0)).current;
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const fav = isFavorite(restaurant.id);
  const [photoIndex, setPhotoIndex] = useState(0);

  const photos = restaurant.photos?.length
    ? restaurant.photos
    : [restaurant.imageUrl ?? 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600'];

  const headerOpacity = scrollY.interpolate({ inputRange: [0, HEADER_HEIGHT - 80], outputRange: [0, 1], extrapolate: 'clamp' });
  const imageScale = scrollY.interpolate({ inputRange: [-100, 0], outputRange: [1.3, 1], extrapolate: 'clamp' });

  function openMaps() {
    const url = `https://maps.google.com/?q=${restaurant.location.latitude},${restaurant.location.longitude}`;
    Linking.openURL(url);
  }

  function callRestaurant() {
    if (restaurant.phoneNumber) {
      Linking.openURL(`tel:${restaurant.phoneNumber}`);
    }
  }

  function handleFavorite() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(restaurant);
  }

  // Filter reviews that mention the dish
  const dishReviews = dishQuery
    ? (restaurant.reviews ?? []).filter((r) =>
        r.text.toLowerCase().includes(dishQuery.toLowerCase())
      )
    : (restaurant.reviews ?? []);

  const displayReviews = dishReviews.length > 0 ? dishReviews : (restaurant.reviews ?? []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Floating header (appears on scroll) */}
      <Animated.View style={[styles.floatingHeader, { opacity: headerOpacity }]}>
        <BlurView intensity={80} tint="light" style={styles.blurHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.floatingTitle} numberOfLines={1}>{restaurant.name}</Text>
          <TouchableOpacity onPress={handleFavorite} style={styles.headerBtn}>
            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? Colors.error : Colors.text} />
          </TouchableOpacity>
        </BlurView>
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Hero Image */}
        <Animated.View style={[styles.heroContainer, { transform: [{ scale: imageScale }] }]}>
          <FlatList
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={photos}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.heroImage} resizeMode="cover" />
            )}
            onMomentumScrollEnd={(e) => {
              setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / width));
            }}
          />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.heroGradient} />

          {/* Back + fav buttons */}
          <SafeAreaView edges={['top']} style={styles.heroButtons}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.heroBtn}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={22} color={Colors.white} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleFavorite}
              style={[styles.heroBtn, fav && { backgroundColor: Colors.error }]}
              accessibilityRole="button"
              accessibilityLabel={fav ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={Colors.white} />
            </TouchableOpacity>
          </SafeAreaView>

          {/* Photo dots */}
          {photos.length > 1 && (
            <View style={styles.photoDots}>
              {photos.map((_, i) => (
                <View key={i} style={[styles.dot, i === photoIndex && styles.dotActive]} />
              ))}
            </View>
          )}
        </Animated.View>

        {/* Content */}
        <View style={styles.content}>
          {/* Name + rating row */}
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{restaurant.name}</Text>
              <View style={styles.metaRow}>
                <Tag label={restaurant.isOpen ? 'Open Now' : 'Closed'} variant={restaurant.isOpen ? 'open' : 'closed'} />
                {restaurant.priceLevel && (
                  <Text style={styles.priceText}>{'₹'.repeat(restaurant.priceLevel)}</Text>
                )}
              </View>
            </View>
            <RatingBadge rating={restaurant.rating} count={restaurant.userRatingsTotal} />
          </View>

          {/* Dish highlight */}
          {restaurant.dishHighlight && (
            <View style={styles.highlightCard}>
              <Ionicons name="sparkles" size={18} color={Colors.primary} />
              <Text style={styles.highlightText}>{restaurant.dishHighlight}</Text>
            </View>
          )}

          {/* Quick actions */}
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={openMaps} accessibilityRole="button" accessibilityLabel="Get directions">
              <View style={[styles.actionIcon, { backgroundColor: Colors.info + '15' }]}>
                <Ionicons name="navigate" size={20} color={Colors.info} />
              </View>
              <Text style={styles.actionLabel}>Directions</Text>
            </TouchableOpacity>

            {restaurant.phoneNumber && (
              <TouchableOpacity style={styles.actionBtn} onPress={callRestaurant} accessibilityRole="button" accessibilityLabel="Call restaurant">
                <View style={[styles.actionIcon, { backgroundColor: Colors.success + '15' }]}>
                  <Ionicons name="call" size={20} color={Colors.success} />
                </View>
                <Text style={styles.actionLabel}>Call</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.actionBtn} onPress={handleFavorite} accessibilityRole="button">
              <View style={[styles.actionIcon, { backgroundColor: (fav ? Colors.error : Colors.textMuted) + '15' }]}>
                <Ionicons name={fav ? 'heart' : 'heart-outline'} size={20} color={fav ? Colors.error : Colors.textMuted} />
              </View>
              <Text style={styles.actionLabel}>{fav ? 'Saved' : 'Save'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} accessibilityRole="button" accessibilityLabel="Share restaurant">
              <View style={[styles.actionIcon, { backgroundColor: Colors.accent + '20' }]}>
                <Ionicons name="share-social" size={20} color={Colors.accent} />
              </View>
              <Text style={styles.actionLabel}>Share</Text>
            </TouchableOpacity>
          </View>

          {/* Address */}
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{restaurant.address}</Text>
          </View>
          {restaurant.distanceText && (
            <View style={styles.infoRow}>
              <Ionicons name="walk-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.infoText}>{restaurant.distanceText} away</Text>
            </View>
          )}

          {/* ─── Must Try Items ─── */}
          {restaurant.mustTryItems && restaurant.mustTryItems.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="flame" size={18} color={Colors.primary} />
                <Text style={styles.sectionTitle}>Must Try</Text>
              </View>
              <View style={styles.mustTryGrid}>
                {restaurant.mustTryItems.map((item) => (
                  <MustTryCard key={item.name} item={item} />
                ))}
              </View>
            </View>
          )}

          {/* ─── Reviews ─── */}
          {displayReviews.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="chatbubbles" size={18} color={Colors.primary} />
                <Text style={styles.sectionTitle}>
                  {dishQuery ? `Reviews mentioning "${dishQuery}"` : 'Reviews'}
                </Text>
                <Text style={styles.reviewCount}>({displayReviews.length})</Text>
              </View>
              {displayReviews.slice(0, 5).map((review, i) => (
                <ReviewCard key={i} review={review} dishQuery={dishQuery} />
              ))}
            </View>
          )}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

/* ─── Sub-components ─────────────────────────────────── */

function MustTryCard({ item }: { item: MustTryItem }) {
  const tagColors: Record<string, string> = {
    'must-try': Colors.primary,
    'highly-rated': '#D97706',
    'popular': Colors.info,
    'trending': Colors.vegGreen,
  };
  const color = tagColors[item.tag] ?? Colors.primary;

  return (
    <View style={[mustTryStyles.card, { borderLeftColor: color }]}>
      <View style={mustTryStyles.header}>
        <Text style={mustTryStyles.name}>{item.name}</Text>
        <Tag label={item.tag.replace('-', ' ')} variant={item.tag as any} />
      </View>
      <View style={mustTryStyles.meta}>
        <Ionicons name="chatbubble-outline" size={12} color={Colors.textMuted} />
        <Text style={mustTryStyles.mentions}>{item.mentions} mentions in reviews</Text>
        <View style={[mustTryStyles.confidence, { backgroundColor: color + '20' }]}>
          <Text style={[mustTryStyles.confidenceText, { color }]}>
            {Math.round(item.confidence * 100)}% confidence
          </Text>
        </View>
      </View>
    </View>
  );
}

function ReviewCard({ review, dishQuery }: { review: Review; dishQuery?: string }) {
  function highlightDishKeyword(text: string, keyword?: string): React.ReactNode {
    if (!keyword) return <Text style={reviewStyles.text}>{text}</Text>;
    const parts = text.split(new RegExp(`(${keyword})`, 'gi'));
    return (
      <Text style={reviewStyles.text}>
        {parts.map((part, i) =>
          part.toLowerCase() === keyword.toLowerCase()
            ? <Text key={i} style={reviewStyles.highlight}>{part}</Text>
            : part
        )}
      </Text>
    );
  }

  return (
    <View style={reviewStyles.card}>
      <View style={reviewStyles.header}>
        <View style={reviewStyles.avatar}>
          <Text style={reviewStyles.avatarText}>{review.authorName[0]?.toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={reviewStyles.author}>{review.authorName}</Text>
          <Text style={reviewStyles.time}>{review.relativeTime}</Text>
        </View>
        <RatingBadge rating={review.rating} compact />
      </View>
      <View style={reviewStyles.body}>
        {highlightDishKeyword(review.text, dishQuery)}
      </View>
    </View>
  );
}

/* ─── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  floatingHeader: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 100,
  },
  blurHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 48,
    paddingBottom: Spacing.md,
    gap: 10,
  },
  headerBtn: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  floatingTitle: { flex: 1, fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text },
  heroContainer: { height: HEADER_HEIGHT, overflow: 'hidden' },
  heroImage: { width, height: HEADER_HEIGHT },
  heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120 },
  heroButtons: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  heroBtn: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  photoDots: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { width: 18, backgroundColor: Colors.white },

  content: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, padding: Spacing.xl, paddingBottom: 60 },

  nameRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  name: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: Colors.text, lineHeight: 32, marginBottom: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  priceText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textSecondary },

  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary + '10',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  highlightText: { flex: 1, fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium, lineHeight: 20 },

  actionsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.xl, marginTop: Spacing.sm },
  actionBtn: { alignItems: 'center', gap: 6, minWidth: 60 },
  actionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },

  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  infoText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },

  section: { marginTop: Spacing.xxl, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.xl },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text },
  reviewCount: { fontSize: FontSize.sm, color: Colors.textMuted },
  mustTryGrid: { gap: 10 },
});

const mustTryStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    ...Shadow.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  name: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text, flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mentions: { fontSize: FontSize.xs, color: Colors.textMuted, flex: 1 },
  confidence: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full },
  confidenceText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
});

const reviewStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: 10,
    ...Shadow.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: Spacing.sm },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  author: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  body: {},
  text: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  highlight: { backgroundColor: Colors.primary + '30', color: Colors.primary, fontWeight: FontWeight.bold },
});
