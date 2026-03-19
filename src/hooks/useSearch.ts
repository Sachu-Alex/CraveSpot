import { useCallback } from 'react';
import { useSearchStore } from '../store/searchStore';
import { useUserStore } from '../store/userStore';
import { searchNearbyRestaurantsForDish } from '../services/placesService';
import { MOCK_RESTAURANTS } from '../constants/data';
import { rankRestaurants } from '../services/rankingService';

export function useSearch() {
  const { setResults, setSearching, setSearchError, addToHistory, currentQuery, results, isSearching, searchError } =
    useSearchStore();
  const { location } = useUserStore();

  const search = useCallback(
    async (query: string) => {
      if (!query.trim()) return;
      setSearching(true);

      try {
        if (!location) throw new Error('Location not available');

        // Try real API first; fall back to mock data if key not configured
        const apiKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY;
        let restaurants;

        if (apiKey && apiKey !== 'YOUR_API_KEY_HERE') {
          restaurants = await searchNearbyRestaurantsForDish({
            location,
            dishQuery: query,
            radius: 5000,
            maxResults: 20,
          });
        } else {
          // Demo mode with mock data + ranking
          await new Promise((r) => setTimeout(r, 1200)); // Simulate network
          const mock = MOCK_RESTAURANTS.map((r) => ({
            ...r,
            mustTryItems: r.mustTryItems as any,
          }));
          restaurants = rankRestaurants(mock, query);
        }

        setResults(restaurants);
        await addToHistory({
          query,
          timestamp: Date.now(),
          resultCount: restaurants.length,
        });
      } catch (err: any) {
        setSearchError(err?.message ?? 'Search failed. Please try again.');
      }
    },
    [location, setResults, setSearching, setSearchError, addToHistory]
  );

  return { search, results, isSearching, searchError, currentQuery };
}
