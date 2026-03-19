import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserPreferences, Location } from '../types';

interface UserState {
  preferences: UserPreferences;
  location: Location | null;
  isLocationLoading: boolean;

  setPreferences: (prefs: Partial<UserPreferences>) => void;
  setDietType: (diet: UserPreferences['dietType']) => void;
  toggleCuisine: (cuisine: string) => void;
  setBudget: (budget: UserPreferences['budget']) => void;
  completeOnboarding: () => void;
  setLocation: (loc: Location) => void;
  setLocationLoading: (loading: boolean) => void;
  loadPersistedPrefs: () => Promise<void>;
}

const DEFAULT_PREFS: UserPreferences = {
  dietType: 'both',
  cuisines: [],
  budget: 'mid',
  onboardingComplete: false,
};

export const useUserStore = create<UserState>((set, get) => ({
  preferences: DEFAULT_PREFS,
  location: null,
  isLocationLoading: false,

  setPreferences: (prefs) =>
    set((state) => {
      const updated = { ...state.preferences, ...prefs };
      AsyncStorage.setItem('user_prefs', JSON.stringify(updated));
      return { preferences: updated };
    }),

  setDietType: (diet) => {
    const updated = { ...get().preferences, dietType: diet };
    AsyncStorage.setItem('user_prefs', JSON.stringify(updated));
    set({ preferences: updated });
  },

  toggleCuisine: (cuisine) => {
    const current = get().preferences.cuisines;
    const updated = current.includes(cuisine)
      ? current.filter((c) => c !== cuisine)
      : [...current, cuisine];
    const prefs = { ...get().preferences, cuisines: updated };
    AsyncStorage.setItem('user_prefs', JSON.stringify(prefs));
    set({ preferences: prefs });
  },

  setBudget: (budget) => {
    const updated = { ...get().preferences, budget };
    AsyncStorage.setItem('user_prefs', JSON.stringify(updated));
    set({ preferences: updated });
  },

  completeOnboarding: () => {
    const updated = { ...get().preferences, onboardingComplete: true };
    AsyncStorage.setItem('user_prefs', JSON.stringify(updated));
    set({ preferences: updated });
  },

  setLocation: (loc) => set({ location: loc, isLocationLoading: false }),
  setLocationLoading: (loading) => set({ isLocationLoading: loading }),

  loadPersistedPrefs: async () => {
    try {
      const stored = await AsyncStorage.getItem('user_prefs');
      if (stored) {
        set({ preferences: JSON.parse(stored) });
      }
    } catch (e) {
      console.warn('Failed to load persisted prefs');
    }
  },
}));
