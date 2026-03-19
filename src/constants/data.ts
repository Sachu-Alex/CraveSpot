import { DishCategory, TrendingDish } from '../types';

export const DISH_CATEGORIES: DishCategory[] = [
  {
    id: 'breakfast',
    name: 'Breakfast',
    icon: 'sunny',
    mealTime: 'breakfast',
    popularDishes: ['dosa', 'idli', 'poha', 'paratha', 'upma', 'vada'],
  },
  {
    id: 'lunch',
    name: 'Lunch',
    icon: 'restaurant',
    mealTime: 'lunch',
    popularDishes: ['biryani', 'thali', 'dal rice', 'chole bhature', 'paneer', 'roti sabzi'],
  },
  {
    id: 'dinner',
    name: 'Dinner',
    icon: 'moon',
    mealTime: 'dinner',
    popularDishes: ['butter chicken', 'dal makhani', 'pasta', 'pizza', 'noodles', 'fried rice'],
  },
  {
    id: 'snacks',
    name: 'Snacks',
    icon: 'pizza',
    mealTime: 'snacks',
    popularDishes: ['samosa', 'chaat', 'pav bhaji', 'vada pav', 'momos', 'sandwich'],
  },
];

export const POPULAR_SEARCHES = [
  'Masala Dosa', 'Hyderabadi Biryani', 'Butter Chicken',
  'Chole Bhature', 'Pav Bhaji', 'Idli Sambar',
  'Paneer Tikka', 'Momos', 'Vada Pav', 'Coffee',
];

export const CUISINES = [
  'North Indian', 'South Indian', 'Chinese', 'Italian',
  'Mexican', 'Continental', 'Street Food', 'Mughlai',
  'Thai', 'Japanese', 'American', 'Mediterranean',
];

export const TRENDING_DISHES: TrendingDish[] = [
  {
    id: '1',
    name: 'Masala Dosa',
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400',
    restaurantCount: 24,
    avgRating: 4.5,
    priceRange: '₹80–₹150',
    tag: 'Trending',
  },
  {
    id: '2',
    name: 'Hyderabadi Biryani',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
    restaurantCount: 18,
    avgRating: 4.7,
    priceRange: '₹200–₹400',
    tag: 'Must Try',
  },
  {
    id: '3',
    name: 'Butter Chicken',
    imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400',
    restaurantCount: 32,
    avgRating: 4.4,
    priceRange: '₹250–₹450',
    tag: 'Popular',
  },
  {
    id: '4',
    name: 'Momos',
    imageUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400',
    restaurantCount: 41,
    avgRating: 4.3,
    priceRange: '₹80–₹180',
    tag: 'Trending',
  },
  {
    id: '5',
    name: 'Chole Bhature',
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400',
    restaurantCount: 15,
    avgRating: 4.6,
    priceRange: '₹120–₹220',
    tag: 'Classic',
  },
];

export const MOCK_RESTAURANTS = [
  {
    id: '1',
    name: 'MTR - Mavalli Tiffin Rooms',
    placeId: 'mtr_001',
    rating: 4.7,
    userRatingsTotal: 8420,
    distance: 0.8,
    distanceText: '0.8 km',
    priceLevel: 2,
    address: '11, Lalbagh Rd, Mavalli, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600',
    isOpen: true,
    location: { latitude: 12.9519, longitude: 77.5937 },
    dishHighlight: 'Legendary for Masala Dosa since 1924',
    dishMentions: 342,
    mustTryItems: [
      { name: 'Masala Dosa', tag: 'must-try', mentions: 342, confidence: 0.97 },
      { name: 'Rava Idli', tag: 'highly-rated', mentions: 187, confidence: 0.89 },
    ],
    rankScore: 0.96,
  },
  {
    id: '2',
    name: 'Vidyarthi Bhavan',
    placeId: 'vb_001',
    rating: 4.5,
    userRatingsTotal: 5680,
    distance: 1.4,
    distanceText: '1.4 km',
    priceLevel: 1,
    address: 'Gandhi Bazaar, Basavanagudi, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600',
    isOpen: true,
    location: { latitude: 12.9414, longitude: 77.5718 },
    dishHighlight: 'Famous for crispy Ghee Dosa',
    dishMentions: 278,
    mustTryItems: [
      { name: 'Ghee Masala Dosa', tag: 'must-try', mentions: 278, confidence: 0.94 },
    ],
    rankScore: 0.88,
  },
  {
    id: '3',
    name: 'SLV Dosa Camp',
    placeId: 'slv_001',
    rating: 4.3,
    userRatingsTotal: 2140,
    distance: 2.1,
    distanceText: '2.1 km',
    priceLevel: 1,
    address: 'Jayanagar 4th Block, Bengaluru',
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600',
    isOpen: false,
    location: { latitude: 12.9254, longitude: 77.5832 },
    dishHighlight: 'Known for Mysore Masala Dosa',
    dishMentions: 156,
    mustTryItems: [
      { name: 'Mysore Masala Dosa', tag: 'popular', mentions: 156, confidence: 0.82 },
      { name: 'Set Dosa', tag: 'highly-rated', mentions: 98, confidence: 0.75 },
    ],
    rankScore: 0.74,
  },
];

export const PRICE_RANGES = {
  budget: { label: 'Budget', subtitle: 'Under ₹200', icon: '💰' },
  mid: { label: 'Mid-range', subtitle: '₹200 – ₹600', icon: '💳' },
  premium: { label: 'Premium', subtitle: 'Above ₹600', icon: '✨' },
};

export const MEAL_TIME_GREETING = () => {
  const hour = new Date().getHours();
  if (hour < 11) return { greeting: 'Good Morning', mealTime: 'breakfast' as const };
  if (hour < 15) return { greeting: 'Good Afternoon', mealTime: 'lunch' as const };
  if (hour < 18) return { greeting: 'Good Evening', mealTime: 'snacks' as const };
  return { greeting: 'Good Evening', mealTime: 'dinner' as const };
};
