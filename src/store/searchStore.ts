import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Restaurant, SearchHistoryItem } from '../types';

interface SearchState {
  currentQuery: string;
  results: Restaurant[];
  isSearching: boolean;
  searchError: string | null;
  history: SearchHistoryItem[];
  activeFilter: 'relevance' | 'rating' | 'distance';

  setQuery: (q: string) => void;
  setResults: (results: Restaurant[]) => void;
  setSearching: (loading: boolean) => void;
  setSearchError: (err: string | null) => void;
  addToHistory: (item: SearchHistoryItem) => void;
  clearHistory: () => void;
  setFilter: (filter: SearchState['activeFilter']) => void;
  loadHistory: () => Promise<void>;
}

export const useSearchStore = create<SearchState>((set, get) => ({
  currentQuery: '',
  results: [],
  isSearching: false,
  searchError: null,
  history: [],
  activeFilter: 'relevance',

  setQuery: (q) => set({ currentQuery: q }),

  setResults: (results) => set({ results, isSearching: false, searchError: null }),

  setSearching: (loading) => set({ isSearching: loading, searchError: null }),

  setSearchError: (err) => set({ searchError: err, isSearching: false }),

  setFilter: (filter) => {
    set({ activeFilter: filter });
    const results = [...get().results];
    if (filter === 'rating') {
      results.sort((a, b) => b.rating - a.rating);
    } else if (filter === 'distance') {
      results.sort((a, b) => a.distance - b.distance);
    } else {
      results.sort((a, b) => (b.rankScore ?? 0) - (a.rankScore ?? 0));
    }
    set({ results });
  },

  addToHistory: async (item) => {
    const history = get().history.filter((h) => h.query !== item.query);
    const updated = [item, ...history].slice(0, 10);
    set({ history: updated });
    await AsyncStorage.setItem('search_history', JSON.stringify(updated));
  },

  clearHistory: async () => {
    set({ history: [] });
    await AsyncStorage.removeItem('search_history');
  },

  loadHistory: async () => {
    try {
      const stored = await AsyncStorage.getItem('search_history');
      if (stored) set({ history: JSON.parse(stored) });
    } catch (e) {}
  },
}));
