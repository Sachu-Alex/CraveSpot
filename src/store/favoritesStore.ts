import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Restaurant } from '../types';

interface FavoritesState {
  favorites: Restaurant[];
  isFavorite: (id: string) => boolean;
  addFavorite: (r: Restaurant) => void;
  removeFavorite: (id: string) => void;
  toggleFavorite: (r: Restaurant) => void;
  loadFavorites: () => Promise<void>;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favorites: [],

  isFavorite: (id) => get().favorites.some((r) => r.id === id),

  addFavorite: async (r) => {
    const updated = [r, ...get().favorites.filter((f) => f.id !== r.id)];
    set({ favorites: updated });
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  },

  removeFavorite: async (id) => {
    const updated = get().favorites.filter((r) => r.id !== id);
    set({ favorites: updated });
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  },

  toggleFavorite: (r) => {
    if (get().isFavorite(r.id)) {
      get().removeFavorite(r.id);
    } else {
      get().addFavorite(r);
    }
  },

  loadFavorites: async () => {
    try {
      const stored = await AsyncStorage.getItem('favorites');
      if (stored) set({ favorites: JSON.parse(stored) });
    } catch (e) {}
  },
}));
