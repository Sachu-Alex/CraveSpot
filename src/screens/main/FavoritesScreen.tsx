import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { useFavoritesStore } from '../../store/favoritesStore';
import { useSearchStore } from '../../store/searchStore';
import { RestaurantCard } from '../../components/common/RestaurantCard';

interface FavoritesScreenProps {
  navigation: any;
}

export function FavoritesScreen({ navigation }: FavoritesScreenProps) {
  const { favorites } = useFavoritesStore();
  const { history, clearHistory } = useSearchStore();

  const handleRestaurantPress = (restaurant: any) => {
    navigation.navigate('RestaurantDetail', { restaurant });
  };

  const sections = [
    ...(favorites.length > 0 ? [{
      title: 'Saved Restaurants',
      icon: 'heart',
      data: ['favorites-list'],
    }] : []),
    ...(history.length > 0 ? [{
      title: 'Search History',
      icon: 'time',
      data: ['history-list'],
    }] : []),
  ];

  if (favorites.length === 0 && history.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.header}>
          <Text style={styles.title}>Saved</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart-outline" size={48} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Nothing saved yet</Text>
          <Text style={styles.emptySub}>
            Save your favourite restaurants to find them quickly later.
          </Text>
          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => navigation.navigate('Home')}
            accessibilityRole="button"
          >
            <Text style={styles.exploreBtnText}>Explore Dishes</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <View style={styles.header}>
        <Text style={styles.title}>Saved</Text>
        <Text style={styles.subtitle}>{favorites.length} restaurants saved</Text>
      </View>

      <FlatList
        data={[null]}
        keyExtractor={() => 'root'}
        renderItem={() => (
          <View>
            {/* Favorites */}
            {favorites.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="heart" size={18} color={Colors.error} />
                  <Text style={styles.sectionTitle}>Saved Restaurants</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{favorites.length}</Text>
                  </View>
                </View>
                {favorites.map((r) => (
                  <RestaurantCard
                    key={r.id}
                    restaurant={r}
                    onPress={() => handleRestaurantPress(r)}
                    style={{ marginHorizontal: Spacing.xl }}
                  />
                ))}
              </View>
            )}

            {/* Search History */}
            {history.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="time" size={18} color={Colors.primary} />
                  <Text style={styles.sectionTitle}>Recent Searches</Text>
                  <TouchableOpacity
                    onPress={clearHistory}
                    style={{ marginLeft: 'auto' }}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search history"
                  >
                    <Text style={styles.clearText}>Clear all</Text>
                  </TouchableOpacity>
                </View>

                {history.map((item) => (
                  <TouchableOpacity
                    key={item.query + item.timestamp}
                    style={styles.historyRow}
                    onPress={() => navigation.navigate('Search', { query: item.query })}
                    accessibilityRole="button"
                  >
                    <View style={styles.historyIcon}>
                      <Ionicons name="search" size={16} color={Colors.primary} />
                    </View>
                    <View style={styles.historyContent}>
                      <Text style={styles.historyQuery}>{item.query}</Text>
                      <Text style={styles.historyMeta}>
                        {item.resultCount} results • {formatTime(item.timestamp)}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.lg },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },

  section: { marginBottom: Spacing.xxl },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text },
  badge: {
    backgroundColor: Colors.primary + '20',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.bold },
  clearText: { fontSize: FontSize.sm, color: Colors.error, fontWeight: FontWeight.medium },

  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    backgroundColor: Colors.white,
  },
  historyIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  historyContent: { flex: 1 },
  historyQuery: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
  historyMeta: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl },
  emptyIcon: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  emptyTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 8 },
  emptySub: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xxl },
  exploreBtn: {
    paddingHorizontal: Spacing.xxxl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    ...Shadow.card,
  },
  exploreBtnText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.md },
});
