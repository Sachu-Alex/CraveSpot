import axios from 'axios';
import { Restaurant, Location, Review, MustTryItem } from '../types';
import {
  countDishMentions,
  extractMustTryItems,
  generateDishHighlight,
  rankRestaurants,
} from './rankingService';

// Replace with your actual Google Places API key
const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY ?? 'YOUR_API_KEY_HERE';
const BASE_URL = 'https://maps.googleapis.com/maps/api/place';

export interface NearbySearchOptions {
  location: Location;
  dishQuery: string;
  radius?: number;      // meters, default 3000
  maxResults?: number;  // default 20
}

/**
 * Fetch photo URL from a photo reference string.
 */
export function getPhotoUrl(photoRef: string, maxWidth = 600): string {
  return `${BASE_URL}/photo?maxwidth=${maxWidth}&photoreference=${photoRef}&key=${GOOGLE_PLACES_API_KEY}`;
}

/**
 * Compute straight-line distance between two coordinates (Haversine formula).
 */
function haversineDistance(a: Location, b: Location): number {
  const R = 6371; // Earth radius in km
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const dLat = lat2 - lat1;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const dist = 2 * R * Math.asin(Math.sqrt(h));
  return Math.round(dist * 10) / 10;
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Search nearby restaurants via Google Places Nearby Search.
 * Then enrich each with reviews and dish-mention analysis.
 */
export async function searchNearbyRestaurantsForDish(
  opts: NearbySearchOptions
): Promise<Restaurant[]> {
  const { location, dishQuery, radius = 3000, maxResults = 15 } = opts;

  // Step 1: Nearby search with keyword
  const nearbyRes = await axios.get(`${BASE_URL}/nearbysearch/json`, {
    params: {
      location: `${location.latitude},${location.longitude}`,
      radius,
      type: 'restaurant',
      keyword: dishQuery,
      key: GOOGLE_PLACES_API_KEY,
    },
  });

  const places = nearbyRes.data?.results?.slice(0, maxResults) ?? [];

  // Step 2: Enrich with details + reviews for each place (parallel)
  const enriched = await Promise.allSettled(
    places.map((place: any) => enrichPlaceWithDishData(place, location, dishQuery))
  );

  const restaurants: Restaurant[] = enriched
    .filter((r): r is PromiseFulfilledResult<Restaurant> => r.status === 'fulfilled')
    .map((r) => r.value);

  // Step 3: Rank by dish relevance
  return rankRestaurants(restaurants, dishQuery);
}

/**
 * Fetch full place details + reviews, then analyze dish mentions.
 */
async function enrichPlaceWithDishData(
  place: any,
  userLocation: Location,
  dishQuery: string
): Promise<Restaurant> {
  const detailRes = await axios.get(`${BASE_URL}/details/json`, {
    params: {
      place_id: place.place_id,
      fields: [
        'name', 'rating', 'user_ratings_total', 'formatted_address',
        'photos', 'reviews', 'opening_hours', 'price_level',
        'formatted_phone_number', 'website', 'geometry',
      ].join(','),
      key: GOOGLE_PLACES_API_KEY,
    },
  });

  const detail = detailRes.data?.result ?? {};
  const placeLocation: Location = {
    latitude: detail.geometry?.location?.lat ?? place.geometry?.location?.lat,
    longitude: detail.geometry?.location?.lng ?? place.geometry?.location?.lng,
  };

  const distance = haversineDistance(userLocation, placeLocation);

  // Parse reviews
  const rawReviews: any[] = detail.reviews ?? [];
  const reviews: Review[] = rawReviews.map((r) => ({
    authorName: r.author_name,
    rating: r.rating,
    text: r.text,
    time: r.time,
    relativeTime: r.relative_time_description,
    profilePhotoUrl: r.profile_photo_url,
    dishKeywords: [],
  }));

  // Count dish mentions across all reviews
  let totalMentions = 0;
  reviews.forEach((review) => {
    const mentions = countDishMentions(review.text, dishQuery);
    totalMentions += mentions;
    review.dishKeywords = mentions > 0 ? [dishQuery] : [];
  });

  // Extract must-try items
  const mustTryItems: MustTryItem[] = extractMustTryItems(reviews, dishQuery);

  // Photo URLs
  const photos: string[] = (detail.photos ?? place.photos ?? [])
    .slice(0, 5)
    .map((p: any) => getPhotoUrl(p.photo_reference));

  return {
    id: place.place_id,
    name: detail.name ?? place.name,
    placeId: place.place_id,
    rating: detail.rating ?? place.rating ?? 0,
    userRatingsTotal: detail.user_ratings_total ?? place.user_ratings_total ?? 0,
    distance,
    distanceText: formatDistance(distance),
    priceLevel: detail.price_level ?? place.price_level,
    address: detail.formatted_address ?? place.vicinity ?? '',
    imageUrl: photos[0],
    photos,
    isOpen: detail.opening_hours?.open_now ?? place.opening_hours?.open_now,
    phoneNumber: detail.formatted_phone_number,
    website: detail.website,
    location: placeLocation,
    dishMentions: totalMentions,
    dishHighlight: generateDishHighlight(detail.name ?? place.name, dishQuery, totalMentions),
    mustTryItems,
    reviews,
    rankScore: 0,  // will be computed in rankRestaurants
  };
}

/**
 * Get restaurants using text search (fallback).
 */
export async function textSearchRestaurants(
  query: string,
  location: Location
): Promise<Restaurant[]> {
  const res = await axios.get(`${BASE_URL}/textsearch/json`, {
    params: {
      query: `${query} restaurant near me`,
      location: `${location.latitude},${location.longitude}`,
      radius: 5000,
      key: GOOGLE_PLACES_API_KEY,
    },
  });

  const places = res.data?.results?.slice(0, 10) ?? [];

  return places.map((place: any): Restaurant => {
    const placeLocation: Location = {
      latitude: place.geometry?.location?.lat,
      longitude: place.geometry?.location?.lng,
    };
    const distance = haversineDistance(location, placeLocation);
    const photos = (place.photos ?? []).slice(0, 3).map((p: any) => getPhotoUrl(p.photo_reference));

    return {
      id: place.place_id,
      name: place.name,
      placeId: place.place_id,
      rating: place.rating ?? 0,
      userRatingsTotal: place.user_ratings_total ?? 0,
      distance,
      distanceText: formatDistance(distance),
      address: place.formatted_address ?? '',
      imageUrl: photos[0],
      photos,
      location: placeLocation,
      dishMentions: 0,
      rankScore: 0,
    };
  });
}
