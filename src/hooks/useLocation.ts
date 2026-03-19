import { useEffect, useCallback } from 'react';
import * as ExpoLocation from 'expo-location';
import { useUserStore } from '../store/userStore';
import { Location } from '../types';

export function useLocation() {
  const { location, isLocationLoading, setLocation, setLocationLoading } = useUserStore();

  const requestLocation = useCallback(async () => {
    setLocationLoading(true);
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // Fallback to Bangalore city center
        setLocation({
          latitude: 12.9716,
          longitude: 77.5946,
          city: 'Bengaluru',
          address: 'Bengaluru, Karnataka',
        });
        return;
      }

      const pos = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.Balanced,
      });

      const geocode = await ExpoLocation.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });

      const place = geocode[0];
      const loc: Location = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        city: place?.city ?? place?.subregion ?? undefined,
        address: [place?.street, place?.city, place?.region]
          .filter(Boolean)
          .join(', '),
      };

      setLocation(loc);
    } catch (e) {
      setLocation({
        latitude: 12.9716,
        longitude: 77.5946,
        city: 'Bengaluru',
        address: 'Bengaluru, Karnataka',
      });
    }
  }, [setLocation, setLocationLoading]);

  useEffect(() => {
    if (!location) {
      requestLocation();
    }
  }, []);

  return { location, isLocationLoading, requestLocation };
}
