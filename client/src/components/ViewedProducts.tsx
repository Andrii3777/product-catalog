import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { products } from "../fetchers";
import ProductCard from "./ProductCard";
import styles from "../css/ViewedProducts.module.css";
import type { RootState } from "../store/store";
import type { RecentlyViewedProduct } from "../fetchers/products";

const ViewedProducts: React.FC = () => {
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedProduct[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isAuthenticated, isLoading: isAuthLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const fetchRecentlyViewed = useCallback(async () => {
    try {
      setLoading(true);
      const response = await products.getRecentlyViewed({ limit: 10 });
      setRecentlyViewed(response.data);
      setError(null);
    } catch (err) {
      setError(
        "Failed to load recently viewed products. Please try again later."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      setLoading(false);
      return;
    }

    if (isAuthenticated) {
      fetchRecentlyViewed();
    }
  }, [isAuthenticated, isAuthLoading, fetchRecentlyViewed]);

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (loading) {
    return <div className={styles.loading}>Loading recently viewed...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  if (!isAuthenticated || recentlyViewed.length === 0) {
    return null;
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Recently Viewed</h2>
      <div className={styles.scrollContainer}>
        <div className={styles.productsList}>
          {recentlyViewed.map((item) => (
            <div key={item.id} className={styles.productWrapper}>
              <ProductCard product={item.product} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(ViewedProducts);
