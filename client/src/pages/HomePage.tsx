import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { categories, products } from "../fetchers";
import type { Category } from "../fetchers/categories/types";
import styles from "../css/HomePage.module.css";
import ProductsArea from "../components/ProductsArea";

const HomePage: React.FC = () => {
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
  });
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState<"price" | "title" | "createdAt">(
    "createdAt"
  );
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");

  const {
    data: categoriesList,
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useQuery({
    queryKey: ["categories", "tree"],
    queryFn: async () => {
      const response = await categories.getCategories();
      return response.data;
    },
  });

  const {
    data: productsData,
    isLoading: productsLoading,
    error: productsError,
  } = useQuery({
    queryKey: [
      "products",
      selectedCategory?.id,
      pagination.page,
      pagination.limit,
      minPrice,
      maxPrice,
      sortBy,
      order,
    ],
    queryFn: async () => {
      if (selectedCategory) {
        const response = await products.getCategoryProducts(
          selectedCategory.id,
          {
            page: pagination.page,
            limit: pagination.limit,
            minPrice,
            maxPrice,
            sortBy,
            order,
          }
        );
        return response.data;
      } else {
        const response = await products.getRecommendedProducts({
          page: pagination.page,
          limit: pagination.limit,
        });
        return response.data;
      }
    },
  });

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = useCallback((newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  }, []);

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleClearFilters = () => {
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setSortBy("createdAt");
    setOrder("DESC");
    setPagination((prev) => ({ ...prev, page: 1 }));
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
          <div className={styles.error}>Failed to load categories</div>
        ) : (
          <div className={styles.categoriesList}>
            {categoriesList?.map(renderCategory)}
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
          <ProductsArea
            title={
              selectedCategory
                ? `Products in "${selectedCategory.name}"`
                : "Recommended Products"
            }
            products={productsData?.data || []}
            currentPage={pagination.page}
            totalPages={productsData?.pagination.totalPages || 1}
            onPageChange={handlePageChange}
            columns={4}
            loading={productsLoading}
            error={productsError ? "Failed to load products" : null}
          />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
