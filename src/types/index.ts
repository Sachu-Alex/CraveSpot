export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
}

export interface UserPreferences {
  dietType: 'veg' | 'non-veg' | 'both';
  cuisines: string[];
  budget: 'budget' | 'mid' | 'premium';
  onboardingComplete: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  placeId: string;
  rating: number;
  userRatingsTotal: number;
  distance: number;          // in km
  distanceText: string;      // "1.2 km"
  priceLevel?: number;       // 1-4
  address: string;
  imageUrl?: string;
  photos?: string[];
  isOpen?: boolean;
  phoneNumber?: string;
  website?: string;
  location: Location;
  cuisineTypes?: string[];
  // Dish-specific enrichment
  dishMentions?: number;     // how many times target dish appears in reviews
  dishHighlight?: string;    // "Famous for Masala Dosa"
  mustTryItems?: MustTryItem[];
  reviews?: Review[];
  // Computed ranking score
  rankScore?: number;
}

export interface Review {
  authorName: string;
  rating: number;
  text: string;
  time: number;
  relativeTime?: string;
  dishKeywords?: string[];
  profilePhotoUrl?: string;
}

export interface MustTryItem {
  name: string;
  tag: 'must-try' | 'highly-rated' | 'popular' | 'trending';
  mentions: number;
  confidence: number;        // 0-1
}

export interface SearchResult {
  restaurants: Restaurant[];
  query: string;
  totalFound: number;
  timestamp: number;
}

export interface DishCategory {
  id: string;
  name: string;
  icon: string;             // icon name from @expo/vector-icons
  mealTime: 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'all';
  popularDishes: string[];
}

export interface TrendingDish {
  id: string;
  name: string;
  imageUrl: string;
  restaurantCount: number;
  avgRating: number;
  priceRange: string;
  tag?: string;
}

export interface SearchHistoryItem {
  query: string;
  timestamp: number;
  resultCount: number;
}

export type BudgetLevel = 'budget' | 'mid' | 'premium';
export type DietType = 'veg' | 'non-veg' | 'both';
export type MealTime = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface RankingWeights {
  dishMentions: number;   // 0.40
  rating: number;         // 0.25
  distance: number;       // 0.20
  popularity: number;     // 0.15
}
