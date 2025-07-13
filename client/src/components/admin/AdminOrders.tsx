import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import styles from "../../css/admin/AdminOrders.module.css";
import { admin } from "../../fetchers";
import type { GetAdminOrdersResponse } from "../../fetchers/admin/orders";
import OrderCard from "../OrderCard";

const AdminOrdersPage: React.FC = () => {
  const queryClient = useQueryClient();

  const {
    data: ordersData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => admin.orders.getAdminOrders(),
    refetchOnWindowFocus: true,
  });

  const { mutate: updateOrderStatus } = useMutation({
    mutationFn: ({
      orderId,
      newStatus,
    }: {
      orderId: string;
      newStatus: string;
    }) => admin.orders.updateOrderStatus(orderId, newStatus),
    onMutate: async ({ orderId, newStatus }) => {
      await queryClient.cancelQueries({ queryKey: ["admin-orders"] });

      const previousOrders = queryClient.getQueryData<GetAdminOrdersResponse>([
        "admin-orders",
      ]);

      queryClient.setQueryData<GetAdminOrdersResponse>(
        ["admin-orders"],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((order) =>
              order.id === orderId ? { ...order, status: newStatus } : order
            ),
          };
        }
      );

      return { previousOrders };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousOrders) {
        queryClient.setQueryData(["admin-orders"], context.previousOrders);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  const handleStatusChange = (orderId: string, newStatus: string) => {
    updateOrderStatus({ orderId, newStatus });
  };

  if (isLoading) return <div className={styles.loading}>Loading orders...</div>;
  if (isError)
    return (
      <div className={styles.error}>
        {error?.message || "Failed to load orders. Please try again later."}
      </div>
    );
  if (!ordersData?.data?.length)
    return <div className={styles.empty}>No orders found</div>;

  return (
    <div className={styles.container}>
      <h2>All Orders</h2>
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
    </div>
  );
};

export default React.memo(AdminOrdersPage);
