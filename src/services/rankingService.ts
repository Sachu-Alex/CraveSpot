import { Restaurant, Review, MustTryItem, RankingWeights } from '../types';

const DEFAULT_WEIGHTS: RankingWeights = {
  dishMentions: 0.40,   // Dish relevance is king
  rating: 0.25,
  distance: 0.20,
  popularity: 0.15,
};

/**
 * Extract dish keywords from review text.
 * Returns count of how many times the dish (and variations) appear.
 */
export function countDishMentions(reviewText: string, dishQuery: string): number {
  if (!reviewText || !dishQuery) return 0;

  const text = reviewText.toLowerCase();
  const dish = dishQuery.toLowerCase().trim();
  const words = dish.split(/\s+/);

  let count = 0;

  // Exact phrase match
  const phraseRegex = new RegExp(dish.replace(/\s+/g, '\\s+'), 'gi');
  const phraseMatches = text.match(phraseRegex);
  count += (phraseMatches?.length ?? 0) * 3;  // Weight exact matches higher

  // Individual word matches (for multi-word dishes)
  if (words.length > 1) {
    words.forEach((word) => {
      if (word.length > 3) {  // Skip short filler words
        const wordRegex = new RegExp(`\\b${word}\\b`, 'gi');
        const wordMatches = text.match(wordRegex);
        count += wordMatches?.length ?? 0;
      }
    });
  }

  // Common aliases / variations
  const aliases: Record<string, string[]> = {
    dosa: ['dosai', 'dose', 'masala dosa', 'ghee dosa', 'paper dosa', 'crispy dosa'],
    biryani: ['biriyani', 'birayni', 'dum biryani', 'hyderabadi biryani'],
    chicken: ['murgh', 'kozhi', 'grilled chicken', 'roasted chicken'],
    coffee: ['filter coffee', 'kappi', 'cappuccino', 'espresso', 'latte'],
    momos: ['momo', 'dumplings', 'dim sum'],
    idli: ['idly', 'soft idli', 'steamed idli'],
  };

  const dishAliases = Object.entries(aliases).find(([key]) =>
    dish.includes(key)
  )?.[1] ?? [];

  dishAliases.forEach((alias) => {
    if (text.includes(alias)) count += 2;
  });

  return count;
}

/**
 * Extract must-try dishes from a list of reviews using keyword frequency analysis.
 */
export function extractMustTryItems(reviews: Review[], targetDish?: string): MustTryItem[] {
  const dishMentionMap: Record<string, number> = {};

  // Common dish patterns to extract
  const dishPatterns = [
    /\b(masala dosa|ghee dosa|paper dosa|mysore masala dosa|rava dosa)\b/gi,
    /\b(chicken biryani|veg biryani|mutton biryani|prawn biryani|dum biryani)\b/gi,
    /\b(butter chicken|chicken tikka|paneer tikka|dal makhani|palak paneer)\b/gi,
    /\b(filter coffee|cold coffee|cappuccino|latte|espresso)\b/gi,
    /\b(chole bhature|pav bhaji|vada pav|samosa chaat|aloo tikki)\b/gi,
    /\b(rava idli|plain idli|medu vada|sambar vada)\b/gi,
  ];

  reviews.forEach((review) => {
    const text = review.text.toLowerCase();
    dishPatterns.forEach((pattern) => {
      const matches = text.match(pattern) ?? [];
      matches.forEach((match) => {
        const normalized = match.trim().toLowerCase();
        dishMentionMap[normalized] = (dishMentionMap[normalized] ?? 0) + 1;
      });
    });
  });

  // Sort by mentions and build MustTryItem list
  const sorted = Object.entries(dishMentionMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return sorted.map(([name, mentions], index) => ({
    name: name.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    tag: index === 0 ? 'must-try' : mentions > 3 ? 'highly-rated' : 'popular',
    mentions,
    confidence: Math.min(0.5 + mentions * 0.05, 0.99),
  }));
}

/**
 * Generate a human-readable dish highlight string.
 */
export function generateDishHighlight(restaurantName: string, dishQuery: string, mentions: number): string {
  if (mentions === 0) return `Try the ${dishQuery} here`;
  if (mentions > 50) return `Legendary for ${dishQuery} – ${mentions}+ reviews mention it`;
  if (mentions > 20) return `Famous for ${dishQuery} (${mentions} reviews)`;
  if (mentions > 5) return `Known for their ${dishQuery}`;
  return `Serves ${dishQuery}`;
}

/**
 * Compute a normalized score (0–1) for each restaurant.
 * Dish mentions carry the highest weight (0.40) to prioritize dish relevance.
 */
export function computeRankScore(
  restaurant: Restaurant,
  maxMentions: number,
  maxDistance: number,
  weights: RankingWeights = DEFAULT_WEIGHTS
): number {
  // Normalize dish mentions (0–1)
  const mentionScore = maxMentions > 0
    ? Math.min((restaurant.dishMentions ?? 0) / maxMentions, 1)
    : 0;

  // Normalize rating (1–5 → 0–1)
  const ratingScore = (restaurant.rating - 1) / 4;

  // Normalize distance (closer = better, 0–1 inverted)
  const distanceScore = maxDistance > 0
    ? 1 - Math.min(restaurant.distance / maxDistance, 1)
    : 0.5;

  // Popularity based on review count (log scale)
  const maxReviews = 10000;
  const popularityScore = Math.min(
    Math.log10((restaurant.userRatingsTotal ?? 1) + 1) / Math.log10(maxReviews),
    1
  );

  const score =
    mentionScore * weights.dishMentions +
    ratingScore * weights.rating +
    distanceScore * weights.distance +
    popularityScore * weights.popularity;

  return Math.round(score * 100) / 100;
}

/**
 * Rank an array of restaurants for a given dish query.
 */
export function rankRestaurants(
  restaurants: Restaurant[],
  dishQuery: string
): Restaurant[] {
  if (!restaurants.length) return [];

  const maxMentions = Math.max(...restaurants.map((r) => r.dishMentions ?? 0), 1);
  const maxDistance = Math.max(...restaurants.map((r) => r.distance), 1);

  return restaurants
    .map((r) => ({
      ...r,
      rankScore: computeRankScore(r, maxMentions, maxDistance),
      dishHighlight: r.dishHighlight ?? generateDishHighlight(r.name, dishQuery, r.dishMentions ?? 0),
    }))
    .sort((a, b) => (b.rankScore ?? 0) - (a.rankScore ?? 0));
}
