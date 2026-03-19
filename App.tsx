import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useUserStore } from './src/store/userStore';
import { useFavoritesStore } from './src/store/favoritesStore';
import { useSearchStore } from './src/store/searchStore';

export default function App() {
  const loadPersistedPrefs = useUserStore((s) => s.loadPersistedPrefs);
  const loadFavorites = useFavoritesStore((s) => s.loadFavorites);
  const loadHistory = useSearchStore((s) => s.loadHistory);

  useEffect(() => {
    // Hydrate all persisted stores on app launch
    Promise.all([loadPersistedPrefs(), loadFavorites(), loadHistory()]);
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
