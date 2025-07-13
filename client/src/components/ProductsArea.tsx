import React, { useMemo, useRef } from "react";
import ProductCard from "./ProductCard";
import styles from "../css/ProductsArea.module.css";
import ViewedProducts from "./ViewedProducts";
import Pagination from "./Pagination";
import type { Product } from "../fetchers/products";

interface ProductsAreaProps {
  title: string;
  products: Product[];
  currentPage: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  columns?: number;
  loading?: boolean;
  error?: string | null;
}

const ProductsArea: React.FC<ProductsAreaProps> = ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  title,
  products,
  currentPage,
  totalPages,
  onPageChange,
  columns = 4,
  loading = false,
  error = null,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const productsGridStyle = useMemo(
    () => ({
      gridTemplateColumns: `repeat(${columns}, 1fr)`,
    }),
    [columns]
  );

  const renderContent = useMemo(() => {
    if (loading) {
      return <div className={styles.loading}>Loading products...</div>;
    }
    if (error) {
      return <div className={styles.error}>{error}</div>;
    }
    return (
      <>
        <div className={styles.productsGrid} style={productsGridStyle}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
        <div>
          <ViewedProducts />
        </div>
      </>
    );
  }, [
    loading,
    error,
    products,
    productsGridStyle,
    currentPage,
    totalPages,
    onPageChange,
  ]);

  return (
    <div className={styles.container} ref={containerRef}>
      <div className={styles.scrollableContent}>{renderContent}</div>
    </div>
  );
};

export default React.memo(ProductsArea);
