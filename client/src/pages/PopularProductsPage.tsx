import React, { useState } from "react";
import { products } from "../fetchers";
import ProductsArea from "../components/ProductsArea";
import styles from "../css/PopularProductsPage.module.css";

const PopularProductsPage: React.FC = () => {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  return (
    <div className={styles.pageContainer}>
      <div className={styles.periodSelector}>
        <button
          className={period === "week" ? styles.active : ""}
          onClick={() => setPeriod("week")}
        >
          This Week
        </button>
        <button
          className={period === "month" ? styles.active : ""}
          onClick={() => setPeriod("month")}
        >
          This Month
        </button>
        <button
          className={period === "year" ? styles.active : ""}
          onClick={() => setPeriod("year")}
        >
          This Year
        </button>
      </div>

      <div className={styles.content}>
        <ProductsArea
          title="Popular Products"
          fetchFunction={async (params) => {
            const response = await products.getPopularProducts({
              ...params,
              period,
            });
            return {
              data: response.data.data,
              pagination: response.data.pagination,
            };
          }}
          defaultLimit={20}
          columns={5}
        />
      </div>
    </div>
  );
};

export default PopularProductsPage;
