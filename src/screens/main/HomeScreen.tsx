import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Animated,
  Image,
  StatusBar,
  Dimensions,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { useUserStore } from '../../store/userStore';
import { useLocation } from '../../hooks/useLocation';
import { SearchBar } from '../../components/common/SearchBar';
import { DISH_CATEGORIES, TRENDING_DISHES, MOCK_RESTAURANTS, MEAL_TIME_GREETING, POPULAR_SEARCHES } from '../../constants/data';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.62;

interface HomeScreenProps {
  navigation: any;
}

/* ─── Animated dish pill ─────────────────────────────── */
function DishPill({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={pillStyles.pill}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.92, useNativeDriver: true, damping: 10 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 10 }).start()}
        accessibilityRole="button"
      >
        <Text style={pillStyles.label}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
const pillStyles = StyleSheet.create({
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,107,53,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,53,0.3)',
    marginRight: 8,
  },
  label: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
});

/* ─── Hero trending card ─────────────────────────────── */
function HeroCard({ dish, onPress }: { dish: any; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={[heroStyles.wrapper, { transform: [{ scale }] }]}>
      <Pressable
        style={heroStyles.card}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, damping: 12 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 12 }).start()}
        accessibilityRole="button"
        accessibilityLabel={`Search for ${dish.name}`}
      >
        <Image source={{ uri: dish.imageUrl }} style={heroStyles.image} resizeMode="cover" />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.82)']}
          style={StyleSheet.absoluteFill}
        />
        {/* Tag */}
        <View style={heroStyles.tag}>
          <Ionicons name="flame" size={11} color={Colors.white} />
          <Text style={heroStyles.tagText}>{dish.tag}</Text>
        </View>
        {/* Info */}
        <View style={heroStyles.info}>
          <Text style={heroStyles.name}>{dish.name}</Text>
          <View style={heroStyles.metaRow}>
            <View style={heroStyles.ratingPill}>
              <Ionicons name="star" size={10} color={Colors.accent} />
              <Text style={heroStyles.rating}>{dish.avgRating}</Text>
            </View>
            <Text style={heroStyles.meta}>{dish.restaurantCount} places</Text>
            <Text style={heroStyles.meta}>·</Text>
            <Text style={heroStyles.meta}>{dish.priceRange}</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}
const heroStyles = StyleSheet.create({
  wrapper: { marginRight: 14, ...Shadow.lg },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.25,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
    backgroundColor: Colors.card,
  },
  image: { ...StyleSheet.absoluteFillObject },
  tag: {
    position: 'absolute',
    top: 12, left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tagText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  info: { position: 'absolute', bottom: 14, left: 14, right: 14 },
  name: { color: Colors.white, fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, marginBottom: 6, lineHeight: 26 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.full,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  rating: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  meta: { color: 'rgba(255,255,255,0.75)', fontSize: FontSize.xs },
});

/* ─── Must Try restaurant card ───────────────────────── */
function MustTryCard({ restaurant, onPress }: { restaurant: any; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={[mustStyles.wrapper, { transform: [{ scale }] }]}>
      <Pressable
        style={mustStyles.card}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, damping: 12 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 12 }).start()}
        accessibilityRole="button"
        accessibilityLabel={restaurant.name}
      >
        {/* Image half */}
        <View style={mustStyles.imageBox}>
          <Image
            source={{ uri: restaurant.imageUrl ?? 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600' }}
            style={mustStyles.image}
            resizeMode="cover"
          />
          {/* Open badge */}
          <View style={[mustStyles.openBadge, { backgroundColor: restaurant.isOpen ? Colors.success : Colors.error }]}>
            <View style={mustStyles.openDot} />
            <Text style={mustStyles.openText}>{restaurant.isOpen ? 'Open' : 'Closed'}</Text>
          </View>
        </View>

        {/* Content */}
        <View style={mustStyles.content}>
          <Text style={mustStyles.name} numberOfLines={1}>{restaurant.name}</Text>

          {/* Highlight */}
          <View style={mustStyles.highlightRow}>
            <Ionicons name="sparkles" size={12} color={Colors.primary} />
            <Text style={mustStyles.highlight} numberOfLines={1}>{restaurant.dishHighlight}</Text>
          </View>

          {/* Meta */}
          <View style={mustStyles.metaRow}>
            <View style={mustStyles.ratingRow}>
              <Ionicons name="star" size={12} color={Colors.accent} />
              <Text style={mustStyles.ratingText}>{restaurant.rating}</Text>
            </View>
            <Text style={mustStyles.dot}>·</Text>
            <Ionicons name="location-outline" size={12} color={Colors.textMuted} />
            <Text style={mustStyles.metaText}>{restaurant.distanceText}</Text>
          </View>

          {/* Must-try chips */}
          {restaurant.mustTryItems?.length > 0 && (
            <View style={mustStyles.chips}>
              {restaurant.mustTryItems.slice(0, 1).map((item: any) => (
                <View key={item.name} style={mustStyles.chip}>
                  <Text style={mustStyles.chipText}>{item.name}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}
const mustStyles = StyleSheet.create({
  wrapper: { marginBottom: 12, borderRadius: Radius.xl, ...Shadow.md },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    height: 110,
  },
  imageBox: { width: 110, position: 'relative' },
  image: { width: '100%', height: '100%' },
  openBadge: {
    position: 'absolute',
    bottom: 6, left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  openDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.white },
  openText: { color: Colors.white, fontSize: 9, fontWeight: FontWeight.bold },
  content: { flex: 1, padding: 12, justifyContent: 'space-between' },
  name: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  highlight: { fontSize: FontSize.xs, color: Colors.primary, flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.text },
  dot: { color: Colors.textMuted, fontSize: FontSize.xs },
  metaText: { fontSize: FontSize.xs, color: Colors.textMuted },
  chips: { flexDirection: 'row', gap: 6 },
  chip: {
    backgroundColor: Colors.primary + '15',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipText: { fontSize: 10, color: Colors.primary, fontWeight: FontWeight.semibold },
});

/* ─── Category chip ──────────────────────────────────── */
function CategoryChip({ cat, isSelected, onPress }: { cat: any; isSelected: boolean; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={[catStyles.chip, isSelected && catStyles.chipSelected]}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.9, useNativeDriver: true, damping: 10 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 10 }).start()}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
      >
        <Ionicons
          name={cat.icon as any}
          size={16}
          color={isSelected ? Colors.white : Colors.primary}
        />
        <Text style={[catStyles.label, isSelected && catStyles.labelSelected]}>{cat.name}</Text>
      </Pressable>
    </Animated.View>
  );
}
const catStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary + '35',
    marginRight: 8,
    ...Shadow.sm,
  },
  chipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.primary },
  labelSelected: { color: Colors.white },
});

/* ─── Section header ─────────────────────────────────── */
function SectionHead({ title, subtitle, emoji, onSeeAll }: { title: string; subtitle?: string; emoji?: string; onSeeAll?: () => void }) {
  return (
    <View style={secStyles.row}>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {emoji && <Text style={{ fontSize: 18 }}>{emoji}</Text>}
          <Text style={secStyles.title}>{title}</Text>
        </View>
        {subtitle && <Text style={secStyles.sub}>{subtitle}</Text>}
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={secStyles.seeAll}>See all</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
const secStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.text },
  sub: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
});

/* ─── Main HomeScreen ────────────────────────────────── */
export function HomeScreen({ navigation }: HomeScreenProps) {
  const [query, setQuery] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(DISH_CATEGORIES[0].id);
  const [refreshing, setRefreshing] = useState(false);
  const { preferences } = useUserStore();
  const { location } = useLocation();
  const { greeting } = MEAL_TIME_GREETING();
  const selectedCat = DISH_CATEGORIES.find((c) => c.id === selectedCatId) ?? DISH_CATEGORIES[0];

  // Fade-in on mount
  const mountAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(mountAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const handleSearch = useCallback((q: string) => {
    if (!q.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('Search', { query: q });
  }, [navigation]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1000));
    setRefreshing(false);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <SafeAreaView edges={['top']} style={{ backgroundColor: Colors.background }}>
        {/* ─── Sticky Header ────────────────────────── */}
        <View style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <TouchableOpacity style={styles.locationRow} accessibilityRole="button" accessibilityLabel="Change location">
              <Ionicons name="location" size={13} color={Colors.primary} />
              <Text style={styles.locationText} numberOfLines={1}>
                {location?.city ?? 'Detecting…'}
              </Text>
              <Ionicons name="chevron-down" size={11} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.avatarBtn} accessibilityRole="button" accessibilityLabel="Profile">
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.avatar}>
              <Ionicons name="person" size={18} color={Colors.white} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <Animated.ScrollView
        style={{ opacity: mountAnim }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* ─── Hero Title ───────────────────────────── */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>What are you{'\n'}craving today?</Text>
        </View>

        {/* ─── Search Bar ───────────────────────────── */}
        <View style={styles.searchSection}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmit={handleSearch}
            onFocus={() => navigation.navigate('Search', { autoFocus: true })}
            placeholder="dosa, biryani, coffee…"
          />
        </View>

        {/* ─── Quick Searches ───────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll} contentContainerStyle={{ paddingLeft: Spacing.xl, paddingRight: Spacing.md }}>
          {POPULAR_SEARCHES.map((s) => (
            <DishPill key={s} label={s} onPress={() => handleSearch(s)} />
          ))}
        </ScrollView>

        {/* ─── Trending Now ─────────────────────────── */}
        <View style={styles.section}>
          <SectionHead title="Trending Now" subtitle="Most searched near you" emoji="🔥" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: Spacing.md }}>
            {TRENDING_DISHES.map((dish) => (
              <HeroCard
                key={dish.id}
                dish={dish}
                onPress={() => handleSearch(dish.name)}
              />
            ))}
          </ScrollView>
        </View>

        {/* ─── Smart Banner ─────────────────────────── */}
        <View style={[styles.section, { paddingBottom: 0 }]}>
          <Pressable
            onPress={() => handleSearch('breakfast')}
            accessibilityRole="button"
          >
            <LinearGradient
              colors={['#FF6B35', '#E85520']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <View style={styles.bannerLeft}>
                <View style={styles.bannerBadge}>
                  <Text style={styles.bannerBadgeText}>AI Pick</Text>
                </View>
                <Text style={styles.bannerTitle}>Perfect for right now</Text>
                <Text style={styles.bannerSub}>Top breakfast spots near you</Text>
              </View>
              <View style={styles.bannerRight}>
                <Text style={{ fontSize: 52 }}>🌅</Text>
              </View>
            </LinearGradient>
          </Pressable>
        </View>

        {/* ─── Categories ───────────────────────────── */}
        <View style={styles.section}>
          <SectionHead title="Browse by meal" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: Spacing.md }}>
            {DISH_CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat.id}
                cat={cat}
                isSelected={selectedCatId === cat.id}
                onPress={() => { Haptics.selectionAsync(); setSelectedCatId(cat.id); }}
              />
            ))}
          </ScrollView>

          {/* Dish pills under category */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ paddingRight: Spacing.md }}>
            {selectedCat.popularDishes.map((d) => (
              <DishPill key={d} label={d} onPress={() => handleSearch(d)} />
            ))}
          </ScrollView>
        </View>

        {/* ─── Must Try Near You ────────────────────── */}
        <View style={styles.section}>
          <SectionHead
            title="Must Try Near You"
            subtitle="Based on dish reviews, not generic ratings"
            emoji="✨"
            onSeeAll={() => handleSearch(selectedCat.popularDishes[0])}
          />
          {MOCK_RESTAURANTS.map((r) => (
            <MustTryCard
              key={r.id}
              restaurant={{ ...r, mustTryItems: r.mustTryItems as any }}
              onPress={() => navigation.navigate('RestaurantDetail', { restaurant: r })}
            />
          ))}
        </View>

        {/* ─── Bento discover grid ──────────────────── */}
        <View style={styles.section}>
          <SectionHead title="Explore by mood" />
          <View style={styles.bentoGrid}>
            {[
              { label: 'Something spicy 🌶️', query: 'spicy food', gradient: ['#7F1D1D', '#DC2626'] as const },
              { label: 'Comfort food 🤗', query: 'comfort food', gradient: ['#1E3A5F', '#2563EB'] as const },
              { label: 'Healthy & light 🥗', query: 'healthy food', gradient: ['#14532D', '#16A34A'] as const },
              { label: 'Sweet cravings 🍰', query: 'dessert', gradient: ['#4C1D95', '#7C3AED'] as const },
            ].map(({ label, query: q, gradient }) => (
              <Pressable
                key={label}
                style={styles.bentoCard}
                onPress={() => handleSearch(q)}
                accessibilityRole="button"
              >
                <LinearGradient colors={gradient} style={[StyleSheet.absoluteFill, { borderRadius: Radius.xl }]} />
                <Text style={styles.bentoLabel}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 32 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background,
  },
  greeting: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: 220 },
  locationText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.text },
  avatarBtn: { marginLeft: Spacing.md },
  avatar: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  heroSection: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing.lg },
  heroTitle: {
    fontSize: 34,
    fontWeight: FontWeight.extrabold,
    color: Colors.text,
    lineHeight: 42,
    letterSpacing: -0.5,
  },

  searchSection: { paddingHorizontal: Spacing.xl, marginBottom: 14 },
  pillScroll: { marginBottom: Spacing.xl },

  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xxl },

  banner: {
    borderRadius: Radius.xxl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xxl,
    ...Shadow.card,
  },
  bannerLeft: { flex: 1 },
  bannerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  bannerBadgeText: { color: Colors.white, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  bannerTitle: { color: Colors.white, fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, marginBottom: 4 },
  bannerSub: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.sm, lineHeight: 20 },
  bannerRight: { marginLeft: Spacing.md },

  bentoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bentoCard: {
    width: (width - Spacing.xl * 2 - 10) / 2,
    height: 90,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    padding: 14,
    ...Shadow.md,
  },
  bentoLabel: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    lineHeight: 20,
  },
});
