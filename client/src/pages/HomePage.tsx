import React, { useEffect, useState, useCallback } from "react";
import { categories, products } from "../fetchers";
import styles from "../css/HomePage.module.css";
import ProductsArea from "../components/ProductsArea";
import type { Category } from "../fetchers/categories";
import type {
  CategoryProductsParams,
  RecommendedProductsParams,
} from "../fetchers/products";

const HomePage: React.FC = () => {
  // Categories state
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  // Selected category state
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [productsAreaKey, setProductsAreaKey] = useState(0);

  // Filter states
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState<"price" | "title" | "createdAt">(
    "createdAt"
  );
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

  const handleCategoryClick = useCallback((category: Category) => {
    setSelectedCategory(category);
  }, []);

  const handleMinPriceChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      if (value === "") {
        setMinPrice(undefined);
        return;
      }

      let numValue = Number(value);
      if (isNaN(numValue)) return;

      numValue = Math.max(0, numValue);

      if (maxPrice !== undefined && numValue > maxPrice) {
        numValue = maxPrice;
      }

      setMinPrice(numValue);
      setProductsAreaKey((prev) => prev + 1);
    },
    [maxPrice]
  );

  const handleMaxPriceChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      if (value === "") {
        setMaxPrice(undefined);
        return;
      }

      let numValue = Number(value);
      if (isNaN(numValue)) return;

      numValue = Math.max(0, numValue);

      if (minPrice !== undefined && numValue < minPrice) {
        numValue = minPrice;
      }

      setMaxPrice(numValue);
      setProductsAreaKey((prev) => prev + 1);
    },
    [minPrice]
  );

  const handleClearFilters = useCallback(() => {
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSortBy("createdAt");
    setOrder("DESC");
    setProductsAreaKey((prev) => prev + 1);
  }, []);

  const renderCategory = useCallback(
    (category: Category, depth = 0) => (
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
              {category.children.map((child) =>
                renderCategory(child, depth + 1)
              )}
            </div>
          </div>
        )}
      </div>
    ),
    [handleCategoryClick, selectedCategory]
  );

  const getCategoryProducts = useCallback(
    async (params: CategoryProductsParams) => {
      if (!selectedCategory)
        return {
          data: [],
          pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
        };

      const response = await products.getCategoryProducts(selectedCategory.id, {
        ...params,
        minPrice,
        maxPrice,
        sortBy,
        order,
      });
      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    },
    [selectedCategory, minPrice, maxPrice, sortBy, order]
  );

  const getRecommendedProducts = useCallback(
    async (params: RecommendedProductsParams) => {
      const response = await products.getRecommendedProducts(params);
      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    },
    []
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

      <div className={styles.content}>
        {selectedCategory && (
          <div className={styles.filtersContainer}>
            <div className={styles.priceFilters}>
              <input
                type="number"
                placeholder="Min price"
                value={minPrice !== undefined ? minPrice : ""}
                onChange={handleMinPriceChange}
                className={styles.priceInput}
                min="0"
                step="1"
              />
              <input
                type="number"
                placeholder="Max price"
                value={maxPrice !== undefined ? maxPrice : ""}
                onChange={handleMaxPriceChange}
                className={styles.priceInput}
                min={minPrice !== undefined ? minPrice : "0"}
                step="1"
              />
            </div>

            <div className={styles.sortFilters}>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "price" | "title" | "createdAt")
                }
                className={styles.sortSelect}
              >
                <option value="price">Price</option>
                <option value="title">Title</option>
                <option value="createdAt">Date</option>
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
              key={`category-${selectedCategory.id}-${productsAreaKey}`}
              title={`Products in "${selectedCategory.name}"`}
              fetchFunction={getCategoryProducts}
              defaultLimit={12}
              columns={4}
            />
          ) : (
            <ProductsArea
              key="recommended"
              title="Recommended Products"
              fetchFunction={getRecommendedProducts}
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
