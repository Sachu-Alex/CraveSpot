import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { useUserStore } from '../../store/userStore';
import { CUISINES } from '../../constants/data';
import { DietType, BudgetLevel } from '../../types';

const { width, height } = Dimensions.get('window');

/* ─── Slide data ─────────────────────────────────────── */
const SLIDES = [
  {
    id: 'welcome',
    emoji: '🍽️',
    gradient: ['#1A0A00', '#3D1500', '#FF6B35'] as const,
    title: 'Discover\nYour Next\nFavourite Dish',
    subtitle: 'Dish-first search powered by real reviews — not just generic ratings.',
    features: [
      { icon: 'search', text: 'Search by dish, not restaurant' },
      { icon: 'flame', text: 'Review-powered ranking' },
      { icon: 'location', text: 'Hyper-local Must-Try picks' },
    ],
  },
  {
    id: 'diet',
    emoji: '🥗',
    gradient: ['#064E3B', '#065F46', '#10B981'] as const,
    title: 'What\'s\nYour Diet?',
    subtitle: 'We personalise every recommendation around your food preferences.',
    features: [],
  },
  {
    id: 'cuisines',
    emoji: '🌍',
    gradient: ['#1E1B4B', '#3730A3', '#6366F1'] as const,
    title: 'Choose Your\nFavourite\nCuisines',
    subtitle: 'Pick as many as you like. You can always change this later.',
    features: [],
  },
  {
    id: 'budget',
    emoji: '💸',
    gradient: ['#7C2D12', '#9A3412', '#F97316'] as const,
    title: 'What\'s Your\nBudget?',
    subtitle: 'We\'ll show you places that match your spending comfort.',
    features: [],
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const { preferences, setDietType, toggleCuisine, setBudget, completeOnboarding } = useUserStore();

  const slide = SLIDES[currentIndex];
  const isLast = currentIndex === SLIDES.length - 1;

  const goToSlide = useCallback((index: number) => {
    if (index < 0 || index >= SLIDES.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex(index);
    scrollRef.current?.scrollTo({ x: index * width, animated: true });
    Animated.spring(progressAnim, {
      toValue: index / (SLIDES.length - 1),
      damping: 18,
      stiffness: 180,
      useNativeDriver: false,
    }).start();
  }, []);

  const handleNext = useCallback(() => {
    Animated.sequence([
      Animated.spring(buttonScale, { toValue: 0.93, useNativeDriver: true, damping: 10 }),
      Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true, damping: 10 }),
    ]).start();

    if (isLast) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      completeOnboarding();
      onComplete();
    } else {
      goToSlide(currentIndex + 1);
    }
  }, [isLast, currentIndex, goToSlide, completeOnboarding, onComplete]);

  const canContinue = () => {
    if (slide.id === 'cuisines') return preferences.cuisines.length > 0;
    return true;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Full-screen gradient background that transitions */}
      <LinearGradient
        colors={slide.gradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
      />

      {/* Decorative blobs */}
      <View style={[styles.blob, styles.blob1]} />
      <View style={[styles.blob, styles.blob2]} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Skip */}
        {!isLast && (
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={() => { completeOnboarding(); onComplete(); }}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}

        {/* Dot progress */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => goToSlide(i)} hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}>
              <Animated.View
                style={[
                  styles.progressDot,
                  i === currentIndex && styles.progressDotActive,
                  i < currentIndex && styles.progressDotDone,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Slide scroller */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
          style={styles.slideScroller}
        >
          {SLIDES.map((s, i) => (
            <View key={s.id} style={styles.slide}>
              {/* Emoji hero */}
              <View style={styles.emojiHero}>
                <View style={styles.emojiRing}>
                  <Text style={styles.heroEmoji}>{s.emoji}</Text>
                </View>
              </View>

              {/* Title */}
              <Text style={styles.title}>{s.title}</Text>
              <Text style={styles.subtitle}>{s.subtitle}</Text>

              {/* Features (welcome slide) */}
              {s.features.length > 0 && (
                <View style={styles.featureList}>
                  {s.features.map((f) => (
                    <View key={f.text} style={styles.featureRow}>
                      <BlurView intensity={30} tint="light" style={styles.featureIcon}>
                        <Ionicons name={f.icon as any} size={18} color={Colors.white} />
                      </BlurView>
                      <Text style={styles.featureText}>{f.text}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Diet step */}
              {s.id === 'diet' && (
                <DietStep selected={preferences.dietType} onSelect={setDietType} />
              )}

              {/* Cuisines step */}
              {s.id === 'cuisines' && (
                <CuisinesStep selected={preferences.cuisines} onToggle={toggleCuisine} />
              )}

              {/* Budget step */}
              {s.id === 'budget' && (
                <BudgetStep selected={preferences.budget} onSelect={setBudget} />
              )}
            </View>
          ))}
        </ScrollView>

        {/* CTA Button */}
        <View style={styles.footer}>
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <Pressable
              style={[styles.ctaBtn, !canContinue() && styles.ctaBtnDisabled]}
              onPress={handleNext}
              disabled={!canContinue()}
              accessibilityRole="button"
              accessibilityLabel={isLast ? 'Get started' : 'Continue'}
            >
              <BlurView intensity={20} tint="light" style={styles.ctaInner}>
                <Text style={styles.ctaText}>
                  {isLast ? 'Start Discovering 🚀' : 'Continue'}
                </Text>
                {!isLast && (
                  <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                )}
              </BlurView>
            </Pressable>
          </Animated.View>

          {/* Back link */}
          {currentIndex > 0 && (
            <TouchableOpacity
              onPress={() => goToSlide(currentIndex - 1)}
              style={styles.backLink}
              accessibilityRole="button"
            >
              <Ionicons name="chevron-back" size={16} color="rgba(255,255,255,0.6)" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

/* ─── Diet Step ──────────────────────────────────────── */
function DietStep({ selected, onSelect }: { selected: DietType; onSelect: (d: DietType) => void }) {
  const options: { key: DietType; label: string; emoji: string; desc: string }[] = [
    { key: 'veg', label: 'Vegetarian', emoji: '🥦', desc: 'No meat, poultry or seafood' },
    { key: 'non-veg', label: 'Non-Veg', emoji: '🍗', desc: 'I eat everything' },
    { key: 'both', label: 'Flexible', emoji: '🤌', desc: 'Depends on my mood' },
  ];

  return (
    <View style={dietStyles.grid}>
      {options.map((opt) => {
        const isSelected = selected === opt.key;
        return (
          <Pressable
            key={opt.key}
            style={[dietStyles.card, isSelected && dietStyles.cardSelected]}
            onPress={() => { Haptics.selectionAsync(); onSelect(opt.key); }}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <Text style={dietStyles.emoji}>{opt.emoji}</Text>
            <Text style={dietStyles.label}>{opt.label}</Text>
            <Text style={dietStyles.desc}>{opt.desc}</Text>
            {isSelected && (
              <View style={dietStyles.check}>
                <Ionicons name="checkmark" size={12} color={Colors.white} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const dietStyles = StyleSheet.create({
  grid: { gap: 10, marginTop: 8 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardSelected: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderColor: 'rgba(255,255,255,0.7)',
  },
  emoji: { fontSize: 28 },
  label: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.white, flex: 1 },
  desc: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.65)', position: 'absolute', bottom: 12, left: 66 },
  check: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
});

/* ─── Cuisines Step ──────────────────────────────────── */
function CuisinesStep({ selected, onToggle }: { selected: string[]; onToggle: (c: string) => void }) {
  return (
    <ScrollView
      style={{ maxHeight: height * 0.32 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={cuisineStyles.grid}
    >
      {CUISINES.map((cuisine) => {
        const isSelected = selected.includes(cuisine);
        return (
          <Pressable
            key={cuisine}
            style={[cuisineStyles.chip, isSelected && cuisineStyles.chipSelected]}
            onPress={() => { Haptics.selectionAsync(); onToggle(cuisine); }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
          >
            {isSelected && <Ionicons name="checkmark-circle" size={14} color={Colors.white} />}
            <Text style={[cuisineStyles.label, isSelected && cuisineStyles.labelSelected]}>
              {cuisine}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const cuisineStyles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  chipSelected: {
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderColor: 'rgba(255,255,255,0.75)',
  },
  label: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.75)', fontWeight: FontWeight.medium },
  labelSelected: { color: Colors.white, fontWeight: FontWeight.bold },
});

/* ─── Budget Step ────────────────────────────────────── */
function BudgetStep({ selected, onSelect }: { selected: BudgetLevel; onSelect: (b: BudgetLevel) => void }) {
  const budgets: { key: BudgetLevel; symbol: string; label: string; range: string; emoji: string }[] = [
    { key: 'budget', symbol: '₹', label: 'Easy on the wallet', range: 'Under ₹200 / person', emoji: '😊' },
    { key: 'mid', symbol: '₹₹', label: 'Mid-range comfort', range: '₹200 – ₹600 / person', emoji: '👌' },
    { key: 'premium', symbol: '₹₹₹', label: 'Premium experience', range: 'Above ₹600 / person', emoji: '✨' },
  ];

  return (
    <View style={budgetStyles.grid}>
      {budgets.map((b) => {
        const isSelected = selected === b.key;
        return (
          <Pressable
            key={b.key}
            style={[budgetStyles.card, isSelected && budgetStyles.cardSelected]}
            onPress={() => { Haptics.selectionAsync(); onSelect(b.key); }}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
          >
            <Text style={budgetStyles.emoji}>{b.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={budgetStyles.symbol}>{b.symbol}</Text>
              <Text style={budgetStyles.label}>{b.label}</Text>
              <Text style={budgetStyles.range}>{b.range}</Text>
            </View>
            {isSelected && (
              <Ionicons name="checkmark-circle" size={24} color="rgba(255,255,255,0.9)" />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const budgetStyles = StyleSheet.create({
  grid: { gap: 10, marginTop: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  cardSelected: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderColor: 'rgba(255,255,255,0.7)',
  },
  emoji: { fontSize: 26 },
  symbol: { fontSize: FontSize.lg, fontWeight: FontWeight.extrabold, color: Colors.white },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.white, marginTop: 2 },
  range: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
});

/* ─── Main styles ────────────────────────────────────── */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A0A00' },
  blob1: { top: -80, right: -60, width: 220, height: 220, borderRadius: 110, opacity: 0.2 },
  blob2: { bottom: 100, left: -80, width: 280, height: 280, borderRadius: 140, opacity: 0.15 },
  blob: {
    position: 'absolute',
    backgroundColor: Colors.white,
  },
  safeArea: { flex: 1 },
  skipBtn: {
    alignSelf: 'flex-end',
    marginRight: Spacing.xl,
    marginTop: Spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  skipText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressDotActive: {
    width: 28,
    backgroundColor: Colors.white,
    borderRadius: 4,
  },
  progressDotDone: {
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  slideScroller: { flex: 1 },
  slide: {
    width,
    paddingHorizontal: Spacing.xl,
  },
  emojiHero: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  emojiRing: {
    width: 110,
    height: 110,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroEmoji: { fontSize: 56 },
  title: {
    fontSize: 38,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    lineHeight: 46,
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.72)',
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  featureList: { gap: 12, marginTop: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIcon: {
    width: 42, height: 42, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  featureText: {
    fontSize: FontSize.md,
    color: Colors.white,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? Spacing.md : Spacing.xl,
    gap: 12,
  },
  ctaBtn: {
    borderRadius: Radius.full,
    overflow: 'hidden',
    ...Shadow.card,
  },
  ctaBtnDisabled: { opacity: 0.45 },
  ctaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 17,
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  ctaText: {
    color: Colors.white,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.3,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  backText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
});
