import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { SearchBar } from '../../components/common/SearchBar';
import { RestaurantCard } from '../../components/common/RestaurantCard';
import { RestaurantCardSkeleton } from '../../components/common/SkeletonLoader';
import { useSearch } from '../../hooks/useSearch';
import { useSearchStore } from '../../store/searchStore';
import { POPULAR_SEARCHES } from '../../constants/data';
import { Restaurant } from '../../types';

type FilterOption = 'relevance' | 'rating' | 'distance';

interface SearchScreenProps {
  navigation: any;
  route: { params?: { query?: string; autoFocus?: boolean } };
}

const FILTER_OPTIONS: { key: FilterOption; label: string; icon: string }[] = [
  { key: 'relevance', label: 'Relevance', icon: 'sparkles' },
  { key: 'rating', label: 'Rating', icon: 'star' },
  { key: 'distance', label: 'Distance', icon: 'location' },
];

export function SearchScreen({ navigation, route }: SearchScreenProps) {
  const initialQuery = route.params?.query ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [hasSearched, setHasSearched] = useState(false);
  const { search, results, isSearching, searchError } = useSearch();
  const { history, clearHistory, activeFilter, setFilter } = useSearchStore();
  const listAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (initialQuery) {
      doSearch(initialQuery);
    }
  }, []);

  useEffect(() => {
    if (results.length > 0) {
      Animated.spring(listAnim, {
        toValue: 1,
        useNativeDriver: true,
        damping: 18,
        stiffness: 200,
      }).start();
    }
  }, [results]);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setQuery(q);
    setHasSearched(true);
    listAnim.setValue(0);
    await search(q);
  }, [search]);

  const handleRestaurantPress = (restaurant: Restaurant) => {
    navigation.navigate('RestaurantDetail', { restaurant, dishQuery: query });
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonList}>
      {[1, 2, 3].map((i) => <RestaurantCardSkeleton key={i} />)}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="search-outline" size={42} color={Colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>No restaurants found</Text>
      <Text style={styles.emptySub}>
        Try a different dish or expand your search radius.
      </Text>
      <TouchableOpacity
        style={styles.tryAgainBtn}
        onPress={() => setHasSearched(false)}
        accessibilityRole="button"
      >
        <Text style={styles.tryAgainText}>Try Different Dish</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSuggestions = () => (
    <View style={styles.suggestions}>
      {/* Search history */}
      {history.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            <TouchableOpacity onPress={clearHistory} accessibilityRole="button">
              <Text style={styles.clearBtn}>Clear</Text>
            </TouchableOpacity>
          </View>
          {history.slice(0, 5).map((item) => (
            <TouchableOpacity
              key={item.query + item.timestamp}
              style={styles.historyRow}
              onPress={() => doSearch(item.query)}
              accessibilityRole="button"
            >
              <Ionicons name="time-outline" size={18} color={Colors.textMuted} />
              <Text style={styles.historyText}>{item.query}</Text>
              <Text style={styles.historyCount}>{item.resultCount} places</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Popular dishes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Dishes</Text>
        <View style={styles.popularGrid}>
          {POPULAR_SEARCHES.map((s) => (
            <TouchableOpacity
              key={s}
              style={styles.popularChip}
              onPress={() => doSearch(s)}
              accessibilityRole="button"
            >
              <Ionicons name="flame-outline" size={14} color={Colors.primary} />
              <Text style={styles.popularText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Search Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.searchWrapper}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmit={doSearch}
            autoFocus={route.params?.autoFocus ?? !initialQuery}
            placeholder="Search dosa, biryani, coffee…"
          />
        </View>
      </View>

      {/* Results count + filters */}
      {hasSearched && !isSearching && results.length > 0 && (
        <View style={styles.resultsBar}>
          <Text style={styles.resultsCount}>
            {results.length} places for <Text style={styles.queryHighlight}>"{query}"</Text>
          </Text>
          <View style={styles.filters}>
            {FILTER_OPTIONS.map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
                onPress={() => setFilter(f.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: activeFilter === f.key }}
              >
                <Ionicons
                  name={f.icon as any}
                  size={12}
                  color={activeFilter === f.key ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.filterText, activeFilter === f.key && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Error state */}
      {searchError && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning-outline" size={16} color={Colors.error} />
          <Text style={styles.errorText}>{searchError}</Text>
          <TouchableOpacity onPress={() => doSearch(query)} accessibilityRole="button">
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      {isSearching && renderSkeleton()}

      {!isSearching && !hasSearched && renderSuggestions()}

      {!isSearching && hasSearched && (
        results.length === 0 ? renderEmpty() : (
          <Animated.FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <Animated.View
                style={{
                  opacity: listAnim,
                  transform: [{
                    translateY: listAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30 + index * 10, 0],
                    }),
                  }],
                }}
              >
                <RestaurantCard
                  restaurant={item}
                  onPress={() => handleRestaurantPress(item)}
                  dishQuery={query}
                  style={{ marginHorizontal: Spacing.xl }}
                />
              </Animated.View>
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={() => (
              <Text style={styles.footerNote}>
                Results ranked by dish relevance, rating & distance
              </Text>
            )}
          />
        )
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: 10,
    backgroundColor: Colors.background,
  },
  backBtn: {
    width: 42, height: 42, borderRadius: 12,
    backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  searchWrapper: { flex: 1 },

  resultsBar: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    gap: 10,
  },
  resultsCount: { fontSize: FontSize.sm, color: Colors.textSecondary },
  queryHighlight: { color: Colors.text, fontWeight: FontWeight.bold },
  filters: { flexDirection: 'row', gap: 8 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  filterTextActive: { color: Colors.white },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    backgroundColor: Colors.error + '15',
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 8,
  },
  errorText: { flex: 1, fontSize: FontSize.sm, color: Colors.error },
  retryText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.error },

  skeletonList: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md },

  list: { paddingTop: Spacing.sm, paddingBottom: 40 },

  suggestions: { flex: 1, paddingTop: Spacing.md },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xxl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text },
  clearBtn: { fontSize: FontSize.sm, color: Colors.error },

  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  historyText: { flex: 1, fontSize: FontSize.md, color: Colors.text },
  historyCount: { fontSize: FontSize.sm, color: Colors.textMuted },

  popularGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  popularChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.primary + '12',
    borderRadius: Radius.full,
  },
  popularText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 8 },
  emptySub: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xxl },
  tryAgainBtn: {
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary + '15',
    borderRadius: Radius.full,
  },
  tryAgainText: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.md },

  footerNote: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
});
