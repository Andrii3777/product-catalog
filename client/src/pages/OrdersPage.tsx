import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import styles from "../css/OrdersPage.module.css";
import OrderCard from "../components/OrderCard";
import { orders } from "../fetchers";
import type { GetOrdersResponse } from "../fetchers/orders";
import type { RootState } from "../store/store";

const OrdersPage: React.FC = () => {
  const [ordersData, setOrdersData] = useState<GetOrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated, isLoading: isAuthLoading } = useSelector(
    (state: RootState) => state.auth
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      setError("Please login to view your orders");
      setLoading(false);
      return;
    }

    if (isAuthenticated) {
      const fetchOrders = async () => {
        try {
          setLoading(true);
          const response = await orders.getOrders();
          setOrdersData(response);
          setError(null);
        } catch (err) {
          setError("Failed to load orders. Please try again later.");
          console.error(err);
        } finally {
          setLoading(false);
        }
      };

      fetchOrders();
    }
  }, [isAuthenticated, isAuthLoading, navigate]);

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (loading) return <div className={styles.loading}>Loading orders...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!ordersData?.data?.length)
    return <div className={styles.empty}>You have no orders</div>;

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
