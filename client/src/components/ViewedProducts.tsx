import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { products } from "../fetchers";
import ProductCard from "./ProductCard";
import styles from "../css/ViewedProducts.module.css";
import type { RootState } from "../store/store";

const ViewedProducts: React.FC = () => {
  const { isAuthenticated, isLoading: isAuthLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const {
    data: recentlyViewed = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["recentlyViewed"],
    queryFn: () =>
      products.getRecentlyViewed({ limit: 10 }).then((res) => res.data),
    enabled: isAuthenticated,
    staleTime: 100,
  });

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (isLoading) {
    return <div className={styles.loading}>Loading recently viewed...</div>;
  }

  if (isError) {
    return (
      <div className={styles.error}>
        {error?.message ||
          "Failed to load recently viewed products. Please try again later."}
      </div>
    );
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
