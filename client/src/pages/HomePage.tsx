import React, { useEffect, useState } from "react";
import { categories, products } from "../fetchers";
import type { Category } from "../fetchers/categories/types";
import styles from "../css/HomePage.module.css";
import ProductsArea from "../components/ProductsArea";

const HomePage: React.FC = () => {
  // Categories state
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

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
        <ProductsArea
          title="Recommended Products"
          fetchFunction={async (params) => {
            const response = await products.getRecommendedProducts(params);
            return {
              data: response.data.data,
              pagination: response.data.pagination,
            };
          }}
          defaultLimit={12}
          columns={4}
        />
      </div>
    </div>
  );
};

export default HomePage;
