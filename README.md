# CraveSpot 🍽️

> **Dish-first food discovery** — find the best nearby restaurants for any craving, ranked by what matters most: the dish itself.

CraveSpot is a modern React Native (Expo) mobile app that helps users discover restaurants based on specific food cravings like dosa, biryani, or coffee. Unlike generic apps that rank by overall rating, CraveSpot analyses real Google reviews to surface how often a dish is mentioned, then applies a custom ranking algorithm to deliver hyper-relevant results.

---

## Screenshots

| Splash | Onboarding | Discover | Search Results | Restaurant Detail |
|--------|-----------|---------|----------------|------------------|
| Animated logo + floating food particles | Immersive full-screen slides | Trending dishes, bento mood grid | Dish-ranked list with filters | Photo carousel, must-try items, filtered reviews |

---

## Features

### Core
| Feature | Description |
|---|---|
| **Dish-Based Search** | Search for a dish (e.g. "masala dosa") — not a restaurant name |
| **Custom Ranking Algorithm** | Ranks by dish mentions (40%), rating (25%), distance (20%), popularity (15%) |
| **Review Analysis** | Scans Google reviews for dish keywords, aliases, and variants |
| **Must-Try Engine** | Extracts top dishes from reviews with confidence scores |
| **Smart Recommendations** | Suggests dishes based on time of day and user preferences |

### Screens
- **Splash Screen** — Animated logo, floating food particles, gradient entrance
- **Onboarding** — 4-step personalization: diet type, cuisines, budget
- **Discover (Home)** — Trending dish cards, AI Pick banner, bento mood grid, must-try list
- **Search** — Instant results with Relevance / Rating / Distance filters, search history
- **Restaurant Detail** — Photo carousel, dish highlight, must-try items, dish-filtered reviews, directions
- **Saved** — Favourite restaurants + search history with timestamps
- **Profile** — Preferences overview, settings

### UX
- Haptic feedback on all key interactions
- Spring-physics press animations on every card
- Skeleton loaders during data fetch
- Demo mode — works fully without a Google Places API key

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 55 |
| Language | TypeScript (strict) |
| State | Zustand |
| Navigation | React Navigation v7 (Stack + Bottom Tabs) |
| Persistence | AsyncStorage |
| HTTP | Axios |
| Location | expo-location |
| Animations | React Native Animated API |
| UI Effects | expo-linear-gradient, expo-blur, expo-haptics |
| Icons | @expo/vector-icons (Ionicons) |
| API | Google Places API (Nearby Search + Place Details) |

---

## Project Structure

```
DishFinder/
├── App.tsx                        # Entry point — store hydration
├── app.json                       # Expo config (name, permissions, bundle IDs)
├── .env.example                   # API key template
│
└── src/
    ├── constants/
    │   ├── theme.ts               # Colors, Spacing, Radius, Shadow, Animation tokens
    │   └── data.ts                # Mock restaurants, trending dishes, categories
    │
    ├── types/
    │   └── index.ts               # Shared TypeScript interfaces
    │
    ├── store/
    │   ├── userStore.ts           # Preferences + location (Zustand)
    │   ├── searchStore.ts         # Query, results, history, active filter
    │   └── favoritesStore.ts      # Saved restaurants
    │
    ├── services/
    │   ├── rankingService.ts      # Custom dish-relevance ranking algorithm
    │   └── placesService.ts       # Google Places API integration
    │
    ├── hooks/
    │   ├── useLocation.ts         # Expo location + reverse geocode
    │   └── useSearch.ts           # Search orchestration (real API / demo mode)
    │
    ├── navigation/
    │   └── AppNavigator.tsx       # Splash → Onboarding → Tab navigator → Detail stack
    │
    ├── screens/
    │   ├── SplashScreen.tsx       # Animated splash with floating particles
    │   ├── onboarding/
    │   │   └── OnboardingScreen.tsx  # 4-slide immersive onboarding
    │   ├── main/
    │   │   ├── HomeScreen.tsx     # Discover screen
    │   │   ├── SearchScreen.tsx   # Dish search + results
    │   │   ├── FavoritesScreen.tsx
    │   │   └── ProfileScreen.tsx
    │   └── detail/
    │       └── RestaurantDetailScreen.tsx
    │
    └── components/
        ├── common/
        │   ├── SearchBar.tsx
        │   ├── RestaurantCard.tsx
        │   ├── RatingBadge.tsx
        │   ├── Tag.tsx
        │   └── SkeletonLoader.tsx
        └── home/
            ├── CategoryPill.tsx
            ├── TrendingDishCard.tsx
            └── SectionHeader.tsx
```

---

## Ranking Algorithm

CraveSpot uses a weighted scoring system that prioritises dish relevance over generic restaurant quality.

```
Score = (dishMentions × 0.40) + (rating × 0.25) + (proximity × 0.20) + (popularity × 0.15)
```

| Signal | Weight | How it's computed |
|---|---|---|
| Dish mentions | 40% | Keyword + alias scan across all Google reviews |
| Rating | 25% | Normalised from 1–5 → 0–1 |
| Distance | 20% | Inverted Haversine distance (closer = higher) |
| Popularity | 15% | Log-scaled review count |

Dish aliases are handled automatically — searching "dosa" also matches "dosai", "dose", "paper dosa", "ghee dosa", etc.

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator — or the **Expo Go** app on a physical device

### Installation

```bash
# Clone the repo
git clone <your-repo-url>
cd DishFinder

# Install dependencies
npm install
```

### Environment Setup

```bash
cp .env.example .env
```

Open `.env` and add your Google Places API key:

```
EXPO_PUBLIC_GOOGLE_PLACES_KEY=your_google_places_api_key_here
```

> **No API key?** The app runs in **demo mode** automatically using realistic mock restaurant data with the full ranking algorithm active.

### Run the App

```bash
# Start Expo dev server
npm start

# iOS
npm run ios

# Android
npm run android
```

---

## Getting a Google Places API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable **Places API** and **Geocoding API**
4. Create an API key under **Credentials**
5. Add the key to your `.env` file

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `EXPO_PUBLIC_GOOGLE_PLACES_KEY` | Optional | Google Places API key. Without it, the app uses mock data. |

---

## App Configuration

Edit `app.json` to customise:

```json
{
  "expo": {
    "name": "CraveSpot",
    "slug": "cravespot",
    "ios": { "bundleIdentifier": "com.cravespot.app" },
    "android": { "package": "com.cravespot.app" }
  }
}
```

---

## Key Design Decisions

- **Dish-first, not restaurant-first** — the search model prioritises what you want to eat, then finds who makes it best nearby.
- **Review mining over star ratings** — a restaurant with 4.2★ but 80 dosa mentions beats a 4.8★ restaurant with 0 mentions for a dosa search.
- **Demo mode by default** — the app is fully functional without backend credentials, making local development and demos frictionless.
- **Zustand for state** — lightweight, no boilerplate, easy AsyncStorage persistence.
- **Animated API only** — no third-party animation library; all animations use React Native's built-in `Animated` for zero extra bundle weight.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## License

MIT © 2025 CraveSpot
