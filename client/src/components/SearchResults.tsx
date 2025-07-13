import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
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
  const [pagination, setPagination] = useState({
    page: 1,
    limit: defaultLimit,
  });

  const {
    data: searchResults,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: [
      "searchProducts",
      searchQuery,
      pagination.page,
      pagination.limit,
    ],
    queryFn: async () => {
      if (!searchQuery) return null;
      const response = await products.searchProducts({
        page: pagination.page,
        limit: pagination.limit,
        query: searchQuery,
      });
      return response.data;
    },
    enabled: !!searchQuery,
  });

  const handlePageChange = useCallback((newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  }, []);

  if (!searchQuery) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.title}>
        <h4>Search Results for "{searchQuery}"</h4>
      </div>
      <div className={styles.content}>
        <ProductsArea
          title="Search Results"
          products={searchResults?.data || []}
          currentPage={pagination.page}
          totalPages={searchResults?.pagination.totalPages || 1}
          onPageChange={handlePageChange}
          columns={columns}
          loading={loading}
          error={error ? "Failed to load search results" : null}
        />
      </div>
    </div>
  );
};

export default React.memo(SearchResults);
