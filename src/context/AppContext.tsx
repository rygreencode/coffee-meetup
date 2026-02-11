import { createContext, useContext, useState, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import type { Location, CoffeeShop, AppState } from '../types';
import { useStarredShops } from '../hooks/useStarredShops';
import { geocodeAddress } from '../utils/geocoding';
import { calculateMidpoint } from '../utils/midpoint';
import { searchCoffeeShops } from '../utils/places';

interface AppContextType extends AppState {
  setAddressA: (address: string) => void;
  setAddressB: (address: string) => void;
  addressA: string;
  addressB: string;
  findMeetupSpot: () => Promise<void>;
  toggleStar: (shopId: string) => void;
  isStarred: (shopId: string) => boolean;
  setMapRef: (map: google.maps.Map | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [addressA, setAddressA] = useState('');
  const [addressB, setAddressB] = useState('');
  const [locationA, setLocationA] = useState<Location | null>(null);
  const [locationB, setLocationB] = useState<Location | null>(null);
  const [midpoint, setMidpoint] = useState<{ lat: number; lng: number } | null>(null);
  const [coffeeShops, setCoffeeShops] = useState<CoffeeShop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);

  const { starredShopIds, toggleStar, isStarred } = useStarredShops();

  const setMapRef = useCallback((map: google.maps.Map | null) => {
    mapRef.current = map;
    if (map && !geocoderRef.current) {
      geocoderRef.current = new google.maps.Geocoder();
    }
  }, []);

  const findMeetupSpot = useCallback(async () => {
    if (!addressA.trim() || !addressB.trim()) {
      setError('Please enter both addresses');
      return;
    }

    if (!mapRef.current || !geocoderRef.current) {
      setError('Map not loaded yet');
      return;
    }

    setIsLoading(true);
    setError(null);
    setCoffeeShops([]);

    try {
      // Geocode both addresses in parallel
      const [coordsA, coordsB] = await Promise.all([
        geocodeAddress(addressA, geocoderRef.current),
        geocodeAddress(addressB, geocoderRef.current),
      ]);

      const locA: Location = { address: addressA, ...coordsA };
      const locB: Location = { address: addressB, ...coordsB };

      setLocationA(locA);
      setLocationB(locB);

      // Calculate midpoint
      const mid = calculateMidpoint(coordsA.lat, coordsA.lng, coordsB.lat, coordsB.lng);
      setMidpoint(mid);

      // Search for coffee shops
      const shops = await searchCoffeeShops(mapRef.current, mid, coordsA, coordsB);

      // Sort: starred first, then by rating
      const sortedShops = [...shops].sort((a, b) => {
        const aStarred = starredShopIds.includes(a.id);
        const bStarred = starredShopIds.includes(b.id);
        if (aStarred && !bStarred) return -1;
        if (!aStarred && bStarred) return 1;
        return b.rating - a.rating;
      });

      setCoffeeShops(sortedShops);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [addressA, addressB, starredShopIds]);

  return (
    <AppContext.Provider
      value={{
        locationA,
        locationB,
        midpoint,
        coffeeShops,
        starredShopIds,
        isLoading,
        error,
        addressA,
        addressB,
        setAddressA,
        setAddressB,
        findMeetupSpot,
        toggleStar,
        isStarred,
        setMapRef,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
