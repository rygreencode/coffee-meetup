import { useApp } from '../context/AppContext';
import { CoffeeShopCard } from './CoffeeShopCard';
import styles from './CoffeeShopList.module.css';

export function CoffeeShopList() {
  const { coffeeShops, isLoading, error, midpoint } = useApp();

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Finding the best coffee spots...</p>
        </div>
      </div>
    );
  }

  if (!midpoint) {
    return (
      <div className={styles.container}>
        <div className={styles.placeholder}>
          <p>Enter two locations above to find coffee shops at your meetup point.</p>
        </div>
      </div>
    );
  }

  if (coffeeShops.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <p>No highly-rated coffee shops found nearby.</p>
          <p className={styles.hint}>Try locations that are closer together.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        {coffeeShops.length} Coffee Shop{coffeeShops.length !== 1 ? 's' : ''} Found
      </h3>
      <div className={styles.list}>
        {coffeeShops.map((shop) => (
          <CoffeeShopCard key={shop.id} shop={shop} />
        ))}
      </div>
    </div>
  );
}
