import React, { useEffect, useState } from "react";
import styles from "../css/OrdersPage.module.css";
import OrderCard from "../components/OrderCard";
import { orders } from "../fetchers";
import type { GetOrdersResponse } from "../fetchers/orders";

const OrdersPage: React.FC = () => {
  const [ordersData, setOrdersData] = useState<GetOrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await orders.getOrders();
        setOrdersData(response);
      } catch (err) {
        setError("Failed to load orders. Please login and try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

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
