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

  // Selected category state
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );

  // Filter states
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState<
    "price" | "title" | "createdAt" | "views"
  >("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");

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

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
  };

  const handleClearFilters = () => {
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSortBy("createdAt");
    setOrder("DESC");
  };

  const renderCategory = (category: Category, depth = 0) => (
    <div key={category.id} className={styles.categoryItem}>
      <div
        className={`${styles.categoryName} ${
          selectedCategory?.id === category.id ? styles.selected : ""
        }`}
        onClick={() => handleCategoryClick(category)}
        onMouseEnter={(e) =>
          (e.currentTarget.style.textDecoration = "underline")
        }
        onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
      >
        {category.name}
      </div>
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
        {/* Filters section - only shown when category is selected */}
        {selectedCategory && (
          <div className={styles.filtersContainer}>
            <div className={styles.priceFilters}>
              <input
                type="number"
                placeholder="Min price"
                value={minPrice || ""}
                onChange={(e) =>
                  setMinPrice(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className={styles.priceInput}
              />
              <input
                type="number"
                placeholder="Max price"
                value={maxPrice || ""}
                onChange={(e) =>
                  setMaxPrice(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className={styles.priceInput}
              />
            </div>

            <div className={styles.sortFilters}>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "price" | "title" | "createdAt" | "views"
                  )
                }
                className={styles.sortSelect}
              >
                <option value="price">Price</option>
                <option value="title">Title</option>
                <option value="createdAt">Date</option>
                <option value="views">Popularity</option>
              </select>

              <select
                value={order}
                onChange={(e) => setOrder(e.target.value as "ASC" | "DESC")}
                className={styles.orderSelect}
              >
                <option value="ASC">Ascending</option>
                <option value="DESC">Descending</option>
              </select>
            </div>

            <button
              onClick={handleClearFilters}
              className={styles.clearFiltersButton}
            >
              Clear Filters
            </button>
          </div>
        )}

        <div className={styles.productsContainer}>
          {selectedCategory ? (
            <ProductsArea
              key={`category-${selectedCategory.id}`}
              title={`Products in "${selectedCategory.name}"`}
              fetchFunction={async (params) => {
                const response = await products.getCategoryProducts(
                  selectedCategory.id,
                  {
                    ...params,
                    minPrice,
                    maxPrice,
                    sortBy,
                    order,
                  }
                );
                return {
                  data: response.data.data,
                  pagination: response.data.pagination,
                };
              }}
              defaultLimit={12}
              columns={4}
            />
          ) : (
            <ProductsArea
              key="recommended"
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
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
