import type { CoffeeShop } from '../types';
import { StarButton } from './StarButton';
import { useApp } from '../context/AppContext';
import styles from './CoffeeShopCard.module.css';

interface CoffeeShopCardProps {
  shop: CoffeeShop;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

function renderStars(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  let stars = '★'.repeat(fullStars);
  if (hasHalf) stars += '½';
  return stars;
}

export function CoffeeShopCard({ shop }: CoffeeShopCardProps) {
  const { isStarred } = useApp();
  const starred = isStarred(shop.id);

  return (
    <div className={`${styles.card} ${starred ? styles.starred : ''}`}>
      {starred && <div className={styles.favoriteBadge}>Your Favorite!</div>}

      <div className={styles.header}>
        <div className={styles.info}>
          <h3 className={styles.name}>{shop.name}</h3>
          <p className={styles.address}>{shop.address}</p>
        </div>
        <StarButton shopId={shop.id} />
      </div>

      <div className={styles.details}>
        <div className={styles.rating}>
          <span className={styles.stars}>{renderStars(shop.rating)}</span>
          <span className={styles.ratingValue}>{shop.rating.toFixed(1)}</span>
          <span className={styles.reviews}>({shop.userRatingsTotal} reviews)</span>
        </div>

        <div className={styles.distances}>
          <span className={styles.distance}>
            <span className={styles.distanceMarker} style={{ backgroundColor: '#4285f4' }}>A</span>
            {shop.distanceFromA ? formatDistance(shop.distanceFromA) : '—'}
          </span>
          <span className={styles.distance}>
            <span className={styles.distanceMarker} style={{ backgroundColor: '#34a853' }}>B</span>
            {shop.distanceFromB ? formatDistance(shop.distanceFromB) : '—'}
          </span>
        </div>

        {shop.isOpen !== undefined && (
          <span className={`${styles.openStatus} ${shop.isOpen ? styles.open : styles.closed}`}>
            {shop.isOpen ? 'Open Now' : 'Closed'}
          </span>
        )}
      </div>
    </div>
  );
}
