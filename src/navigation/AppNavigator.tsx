import React, { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight } from '../constants/theme';
import { HomeScreen } from '../screens/main/HomeScreen';
import { SearchScreen } from '../screens/main/SearchScreen';
import { FavoritesScreen } from '../screens/main/FavoritesScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { RestaurantDetailScreen } from '../screens/detail/RestaurantDetailScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { useUserStore } from '../store/userStore';

/* ─── Types ─────────────────────────────────────────── */
export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  RestaurantDetail: { restaurant: any; dishQuery?: string };
  Search: { query?: string; autoFocus?: boolean };
};

export type MainTabParamList = {
  Home: undefined;
  SearchTab: undefined;
  Favorites: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

/* ─── Tab Navigator ─────────────────────────────────── */
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, { active: string; inactive: string }> = {
            Home: { active: 'home', inactive: 'home-outline' },
            SearchTab: { active: 'search', inactive: 'search-outline' },
            Favorites: { active: 'heart', inactive: 'heart-outline' },
            Profile: { active: 'person', inactive: 'person-outline' },
          };
          const set = icons[route.name] ?? { active: 'ellipse', inactive: 'ellipse-outline' };
          return <Ionicons name={(focused ? set.active : set.inactive) as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Discover' }} />
      <Tab.Screen name="SearchTab" component={SearchScreen} options={{ title: 'Search' }} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Saved' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

/* ─── Root Navigator ─────────────────────────────────── */
export function AppNavigator() {
  const { preferences } = useUserStore();
  const [showSplash, setShowSplash] = useState(true);

  // Show splash first, always
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={preferences.onboardingComplete ? 'MainTabs' : 'Onboarding'}
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        <Stack.Screen
          name="Onboarding"
          options={{ gestureEnabled: false }}
        >
          {(props) => (
            <OnboardingScreen
              onComplete={() => props.navigation.replace('MainTabs')}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="MainTabs" component={MainTabs} />

        <Stack.Screen
          name="RestaurantDetail"
          component={RestaurantDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />

        <Stack.Screen
          name="Search"
          component={SearchScreen}
          options={{ animation: 'slide_from_bottom', gestureDirection: 'vertical' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 0,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
});
