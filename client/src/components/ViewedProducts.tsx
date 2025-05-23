import React, { useEffect, useState } from "react";
import { products } from "../fetchers";
import type { RecentlyViewedProduct } from "../fetchers/products/types";
import ProductCard from "./ProductCard";
import styles from "../css/ViewedProducts.module.css";

const ViewedProducts: React.FC = () => {
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedProduct[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecentlyViewed = async () => {
      try {
        setLoading(true);
        const response = await products.getRecentlyViewed({ limit: 10 });
        setRecentlyViewed(response.data);
      } catch (err) {
        setError(
          "Failed to load recently viewed products. Please login and try again."
        );
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentlyViewed();
  }, []);

  if (loading)
    return <div className={styles.loading}>Loading recently viewed...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (recentlyViewed.length === 0) return null;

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

export default ViewedProducts;
