import React from "react";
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

  if (!searchQuery) {
    return null; // Don't render if no search query
  }

  return (
    <div className={styles.container}>
      <div className={styles.title}>
        <h4>Search Results for "{searchQuery}"</h4>
      </div>
      <div className={styles.content}>
        <ProductsArea
          title="Search Results"
          fetchFunction={async (params) => {
            const response = await products.searchProducts({
              ...params,
              query: searchQuery,
            });
            return {
              data: response.data.data,
              pagination: response.data.pagination,
            };
          }}
          defaultLimit={defaultLimit}
          columns={columns}
        />
      </div>
    </div>
  );
};

export default SearchResults;
