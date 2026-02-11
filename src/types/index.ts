export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface CoffeeShop {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  userRatingsTotal: number;
  distanceFromA?: number;
  distanceFromB?: number;
  isOpen?: boolean;
  photoUrl?: string;
}

export interface AppState {
  locationA: Location | null;
  locationB: Location | null;
  midpoint: { lat: number; lng: number } | null;
  coffeeShops: CoffeeShop[];
  starredShopIds: string[];
  isLoading: boolean;
  error: string | null;
}
