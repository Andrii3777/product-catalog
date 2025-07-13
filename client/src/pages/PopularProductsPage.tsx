import React, { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { products } from "../fetchers";
import ProductsArea from "../components/ProductsArea";
import styles from "../css/PopularProductsPage.module.css";

const PopularProductsPage: React.FC = () => {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
  });

  const {
    data: productsData,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["popularProducts", period, pagination.page, pagination.limit],
    queryFn: async () => {
      const response = await products.getPopularProducts({
        page: pagination.page,
        limit: pagination.limit,
        period,
      });
      return response.data;
    },
  });

  const handlePeriodChange = useCallback(
    (newPeriod: "week" | "month" | "year") => {
      setPeriod(newPeriod);
      setPagination((prev) => ({ ...prev, page: 1 }));
    },
    []
  );

  const handlePageChange = useCallback((newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.periodSelector}>
        <button
          className={period === "week" ? styles.active : ""}
          onClick={() => handlePeriodChange("week")}
        >
          This Week
        </button>
        <button
          className={period === "month" ? styles.active : ""}
          onClick={() => handlePeriodChange("month")}
        >
          This Month
        </button>
        <button
          className={period === "year" ? styles.active : ""}
          onClick={() => handlePeriodChange("year")}
        >
          This Year
        </button>
      </div>
      <div className={styles.content}>
        <ProductsArea
          title="Popular Products"
          products={productsData?.data || []}
          currentPage={pagination.page}
          totalPages={productsData?.pagination.totalPages || 1}
          onPageChange={handlePageChange}
          columns={5}
          loading={loading}
          error={error ? "Failed to load products" : null}
        />
      </div>
    </div>
  );
};

export default PopularProductsPage;
