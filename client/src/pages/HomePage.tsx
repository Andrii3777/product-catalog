import React, { useEffect, useState } from "react";
import { categories, products } from "../fetchers";
import type { Category } from "../fetchers/categories/types";
import type { Product } from "../fetchers/products/types";
import ProductCard from "../components/ProductCard";
import styles from "../css/HomePage.module.css";

const HomePage: React.FC = () => {
  // Categories state
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  // Products state
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12, // 4 products per row * 3 rows
    total: 0,
    totalPages: 1,
  });

  // Fetch categories
  useEffect(() => {
    const fetchCategoriesData = async () => {
      try {
        setCategoriesLoading(true);
        const response = await categories.getCategories();
        setCategoriesList(response.data);
      } catch (err) {
        setCategoriesError("Failed to load categories");
        console.error(err);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategoriesData();
  }, []);

  // Fetch recommended products
  useEffect(() => {
    const fetchRecommendedProducts = async () => {
      try {
        setProductsLoading(true);
        const response = await products.getRecommendedProducts({
          page: pagination.page,
          limit: pagination.limit,
        });
        console.log("response: ", response);

        setRecommendedProducts(response.data.data);
        setPagination((prev) => ({
          ...prev,
          total: response.data.pagination.total,
          totalPages: response.data.pagination.totalPages,
        }));
      } catch (err) {
        setProductsError("Failed to load products");
        console.error(err);
      } finally {
        setProductsLoading(false);
      }
    };

    fetchRecommendedProducts();
  }, [pagination.page, pagination.limit]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const renderCategory = (category: Category, depth = 0) => (
    <div key={category.id} className={styles.categoryItem}>
      <div className={styles.categoryName}>{category.name}</div>
      {category.children.length > 0 && (
        <div
          className={styles.childrenContainer}
          style={{ marginLeft: `${depth * 10}px` }}
        >
          <div className={styles.childrenScroller}>
            {category.children.map((child) => renderCategory(child, depth + 1))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className={styles.container}>
      {/* Left sidebar - Categories */}
      <div className={styles.sidebar}>
        {categoriesLoading ? (
          <div className={styles.loading}>Loading categories...</div>
        ) : categoriesError ? (
          <div className={styles.error}>{categoriesError}</div>
        ) : (
          <div className={styles.categoriesList}>
            {categoriesList.map(renderCategory)}
          </div>
        )}
      </div>

      {/* Right content area - Products */}
      <div className={styles.content}>
        {/* <h2 className={styles.contentTitle}>Recommended Products</h2> */}

        <div className={styles.scrollableContent}>
          {productsLoading ? (
            <div className={styles.loading}>Loading products...</div>
          ) : productsError ? (
            <div className={styles.error}>{productsError}</div>
          ) : (
            <div className={styles.productsGrid}>
              {recommendedProducts.map((product) => (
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
        </div>
      </div>
    </div>
  );
};

export default HomePage;
