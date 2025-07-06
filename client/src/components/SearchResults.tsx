import React, { useCallback, useMemo } from "react";
import { products } from "../fetchers";
import { useSearch } from "../context/SearchContext";
import ProductsArea from "./ProductsArea";
import styles from "../css/SearchResults.module.css";

interface SearchResultsProps {
  columns?: number;
  defaultLimit?: number;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  columns = 5,
  defaultLimit = 20,
}) => {
  const { searchQuery } = useSearch();

  const fetchSearchResults = useCallback(
    async (params: { page: number; limit: number }) => {
      const response = await products.searchProducts({
        ...params,
        query: searchQuery,
      });
      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    },
    [searchQuery]
  );

  const memoizedProductsArea = useMemo(
    () => (
      <div className={styles.container}>
        <div className={styles.title}>
          <h4>Search Results for "{searchQuery}"</h4>
        </div>
        <div className={styles.content}>
          <ProductsArea
            title="Search Results"
            fetchFunction={fetchSearchResults}
            defaultLimit={defaultLimit}
            columns={columns}
          />
        </div>
      </div>
    ),
    [searchQuery, fetchSearchResults, defaultLimit, columns]
  );

  if (!searchQuery) {
    return null;
  }

  return memoizedProductsArea;
};

export default React.memo(SearchResults);
