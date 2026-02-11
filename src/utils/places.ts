import type { CoffeeShop } from '../types';
import { calculateDistance } from './midpoint';

export async function searchCoffeeShops(
  map: google.maps.Map,
  midpoint: { lat: number; lng: number },
  locationA: { lat: number; lng: number },
  locationB: { lat: number; lng: number },
  minRating: number = 4.0,
  radiusMeters: number = 1200
): Promise<CoffeeShop[]> {
  const service = new google.maps.places.PlacesService(map);

  return new Promise((resolve, reject) => {
    const request: google.maps.places.PlaceSearchRequest = {
      location: new google.maps.LatLng(midpoint.lat, midpoint.lng),
      radius: radiusMeters,
      type: 'cafe',
      keyword: 'coffee',
    };

    service.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        const coffeeShops: CoffeeShop[] = results
          .filter((place) => (place.rating ?? 0) >= minRating)
          .map((place) => {
            const lat = place.geometry?.location?.lat() ?? 0;
            const lng = place.geometry?.location?.lng() ?? 0;

            return {
              id: place.place_id ?? '',
              name: place.name ?? 'Unknown',
              address: place.vicinity ?? '',
              lat,
              lng,
              rating: place.rating ?? 0,
              userRatingsTotal: place.user_ratings_total ?? 0,
              distanceFromA: calculateDistance(locationA.lat, locationA.lng, lat, lng),
              distanceFromB: calculateDistance(locationB.lat, locationB.lng, lat, lng),
              isOpen: place.opening_hours?.isOpen?.() ?? undefined,
              photoUrl: place.photos?.[0]?.getUrl({ maxWidth: 200 }),
            };
          })
          .sort((a, b) => b.rating - a.rating);

        resolve(coffeeShops);
      } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
        resolve([]);
      } else {
        reject(new Error(`Places search failed: ${status}`));
      }
    });
  });
}
