import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../../css/admin/AdminOrders.module.css";
import { admin } from "../../fetchers";
import type { GetAdminOrdersResponse } from "../../fetchers/admin/orders";
import OrderCard from "../OrderCard";

const AdminOrdersPage: React.FC = () => {
  const [ordersData, setOrdersData] = useState<GetAdminOrdersResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await admin.orders.getAdminOrders();
      setOrdersData(response);
      setError(null);
    } catch (err) {
      setError("Failed to load orders. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders, navigate]);

  const handleStatusChange = useCallback(
    async (orderId: string, newStatus: string) => {
      try {
        await admin.orders.updateOrderStatus(orderId, newStatus);
        setOrdersData((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            data: prev.data.map((order) =>
              order.id === orderId ? { ...order, status: newStatus } : order
            ),
          };
        });
      } catch (error) {
        console.error("Failed to update order status:", error);
        setError("Failed to update order status. Please try again.");
        // Revert optimistic update by refetching
        fetchOrders();
      }
    },
    [fetchOrders]
  );

  const renderContent = useMemo(() => {
    if (loading) return <div className={styles.loading}>Loading orders...</div>;
    if (error) return <div className={styles.error}>{error}</div>;
    if (!ordersData?.data?.length)
      return <div className={styles.empty}>No orders found</div>;

    return (
      <div className={styles.ordersList}>
        {ordersData.data.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            isAdmin={true}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>
    );
  }, [loading, error, ordersData, handleStatusChange]);

  return (
    <div className={styles.container}>
      <h2>All Orders</h2>
      {renderContent}
    </div>
  );
};

export default React.memo(AdminOrdersPage);
