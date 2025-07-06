import React, { useState, useCallback } from "react";
import { products } from "../fetchers";
import ProductsArea from "../components/ProductsArea";
import styles from "../css/PopularProductsPage.module.css";

const PopularProductsPage: React.FC = () => {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  const handlePeriodChange = useCallback(
    (newPeriod: "week" | "month" | "year") => {
      setPeriod(newPeriod);
    },
    []
  );

  const fetchPopularProducts = useCallback(
    async (params: { page: number; limit: number }) => {
      const response = await products.getPopularProducts({
        ...params,
        period,
      });
      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    },
    [period]
  );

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
          fetchFunction={fetchPopularProducts}
          defaultLimit={20}
          columns={5}
        />
      </div>
    </div>
  );
};

export default PopularProductsPage;
