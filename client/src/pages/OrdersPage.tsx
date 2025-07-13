import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import styles from "../css/OrdersPage.module.css";
import OrderCard from "../components/OrderCard";
import { orders } from "../fetchers";
import type { RootState } from "../store/store";

const OrdersPage: React.FC = () => {
  const { isAuthenticated, isLoading: isAuthLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const {
    data: ordersData,
    isLoading: ordersLoading,
    isError: ordersError,
    error: ordersFetchError,
  } = useQuery({
    queryKey: ["orders"],
    queryFn: () => orders.getOrders().then((res) => res),
    enabled: isAuthenticated,
    refetchOnWindowFocus: true,
  });

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (!isAuthenticated) {
    return <div className={styles.error}>Please login to view your orders</div>;
  }

  if (ordersLoading) {
    return <div className={styles.loading}>Loading orders...</div>;
  }

  if (ordersError) {
    return (
      <div className={styles.error}>
        {ordersFetchError?.message ||
          "Failed to load orders. Please try again later."}
      </div>
    );
  }

  if (!ordersData?.data?.length) {
    return <div className={styles.empty}>You have no orders</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Your Orders</h1>
      <div className={styles.ordersList}>
        {ordersData.data.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
};

export default OrdersPage;
