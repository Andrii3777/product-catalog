import React, { useEffect, useRef, useState } from "react";
import type { Product } from "../fetchers/products/types";
import ProductCard from "./ProductCard";
import styles from "../css/ProductsArea.module.css";
import ViewedProducts from "./ViewedProducts";

interface ProductsAreaProps {
  title: string;
  fetchFunction: (params: { page: number; limit: number }) => Promise<{
    data: Product[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>;
  defaultLimit?: number;
  columns?: number;
}

const ProductsArea: React.FC<ProductsAreaProps> = ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  title,
  fetchFunction,
  defaultLimit = 12,
  columns = 4,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: defaultLimit,
    total: 0,
    totalPages: 1,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [pagination.page]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchFunction({
          page: pagination.page,
          limit: pagination.limit,
        });
        setProducts(response.data);
        setPagination((prev) => ({
          ...prev,
          total: response.pagination.total,
          totalPages: response.pagination.totalPages,
        }));
      } catch (err) {
        setError("Failed to load products");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [pagination.page, pagination.limit, fetchFunction]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  return (
    <div className={styles.container} ref={containerRef}>
      {/* title && <h2 className={styles.title}>{title}</h2> */}

      <div className={styles.scrollableContent}>
        {loading ? (
          <div className={styles.loading}>Loading products...</div>
        ) : error ? (
          <div className={styles.error}>{error}</div>
        ) : (
          <div
            className={styles.productsGrid}
            style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
          >
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className={styles.pagination}>
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
            >
              Next
            </button>
          </div>
        )}
        <div>
          <ViewedProducts />
        </div>
      </div>
    </div>
  );
};

export default ProductsArea;
