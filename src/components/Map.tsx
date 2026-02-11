import { useCallback, useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { useApp } from '../context/AppContext';
import type { CoffeeShop } from '../types';
import styles from './Map.module.css';

const libraries: ('places')[] = ['places'];

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.006,
};

const mapOptions: google.maps.MapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
};

export function Map() {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  const { locationA, locationB, midpoint, coffeeShops, setMapRef, isStarred } = useApp();
  const [selectedShop, setSelectedShop] = useState<CoffeeShop | null>(null);

  const onLoad = useCallback(
    (map: google.maps.Map) => {
      setMapRef(map);
    },
    [setMapRef]
  );

  const onUnmount = useCallback(() => {
    setMapRef(null);
  }, [setMapRef]);

  if (loadError) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          Failed to load Google Maps. Please check your API key.
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading map...</div>
      </div>
    );
  }

  // Calculate bounds to fit all markers
  const center = midpoint || locationA || locationB || defaultCenter;

  return (
    <div className={styles.container}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={midpoint ? 15 : 12}
        options={mapOptions}
        onLoad={onLoad}
        onUnmount={onUnmount}
      >
        {/* Location A marker */}
        {locationA && (
          <Marker
            position={{ lat: locationA.lat, lng: locationA.lng }}
            label={{
              text: 'A',
              color: 'white',
              fontWeight: 'bold',
            }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 12,
              fillColor: '#4285f4',
              fillOpacity: 1,
              strokeColor: 'white',
              strokeWeight: 2,
            }}
          />
        )}

        {/* Location B marker */}
        {locationB && (
          <Marker
            position={{ lat: locationB.lat, lng: locationB.lng }}
            label={{
              text: 'B',
              color: 'white',
              fontWeight: 'bold',
            }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 12,
              fillColor: '#34a853',
              fillOpacity: 1,
              strokeColor: 'white',
              strokeWeight: 2,
            }}
          />
        )}

        {/* Midpoint marker */}
        {midpoint && (
          <Marker
            position={midpoint}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: '#ff9800',
              fillOpacity: 1,
              strokeColor: 'white',
              strokeWeight: 2,
            }}
            title="Midpoint"
          />
        )}

        {/* Coffee shop markers */}
        {coffeeShops.map((shop) => {
          const starred = isStarred(shop.id);
          return (
            <Marker
              key={shop.id}
              position={{ lat: shop.lat, lng: shop.lng }}
              icon={{
                url: starred
                  ? 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
                  : 'https://maps.google.com/mapfiles/ms/icons/coffee.png',
                scaledSize: new google.maps.Size(32, 32),
              }}
              onClick={() => setSelectedShop(shop)}
            />
          );
        })}

        {/* Info window for selected shop */}
        {selectedShop && (
          <InfoWindow
            position={{ lat: selectedShop.lat, lng: selectedShop.lng }}
            onCloseClick={() => setSelectedShop(null)}
          >
            <div className={styles.infoWindow}>
              <h4>{selectedShop.name}</h4>
              <p>{selectedShop.address}</p>
              <p>
                {isStarred(selectedShop.id) ? '★ ' : ''}
                {selectedShop.rating.toFixed(1)} stars ({selectedShop.userRatingsTotal} reviews)
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}
