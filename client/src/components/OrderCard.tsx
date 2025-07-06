import React, { useCallback, useMemo } from "react";
import env from "../configs/config";
import styles from "../css/OrderCard.module.css";
import type { AdminOrder } from "../fetchers/admin/orders";
import type { Order } from "../fetchers/orders";

interface OrderCardProps {
  order: Order | AdminOrder;
  isAdmin?: boolean;
  onStatusChange?: (orderId: string, newStatus: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  isAdmin = false,
  onStatusChange,
}) => {
  const totalPrice = useMemo(
    () => order.items.reduce((sum, item) => sum + Number(item.totalPrice), 0),
    [order.items]
  );

  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  }, []);

  const handleStatusChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onStatusChange?.(order.id, e.target.value);
    },
    [onStatusChange, order.id]
  );

  const handleImageError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.src = "/images/placeholder-product.png";
    },
    []
  );

  const renderItems = useMemo(
    () =>
      order.items.map((item) => (
        <div key={item.id} className={styles.item}>
          <div className={styles.itemImage}>
            <img
              src={`${env.BASE_URL}/uploads/previews/${item?.product?.images[0]?.previewPath}`}
              alt={item.productTitle}
              onError={handleImageError}
              loading="lazy"
            />
          </div>
          <div className={styles.itemInfo}>
            <h5>{item.productTitle}</h5>
            <p>Quantity: {item.quantity}</p>
          </div>
          <div className={styles.itemPrice}>${item.productPrice}</div>
        </div>
      )),
    [order.items, handleImageError]
  );

  const renderStatus = useMemo(() => {
    if (!isAdmin) {
      return <span className={styles[order.status]}>{order.status}</span>;
    }
    return (
      <select
        value={order.status}
        onChange={handleStatusChange}
        className={styles.statusSelect}
      >
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
    );
  }, [isAdmin, order.status, handleStatusChange]);

  const renderUserInfo = useMemo(() => {
    if (!isAdmin || !("user" in order)) return null;
    return (
      <div className={styles.userInfo}>
        <p>
          <strong>Customer:</strong> {order.user.name} ({order.user.email})
        </p>
      </div>
    );
  }, [isAdmin, order]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.status}>Status: {renderStatus}</div>
        <div className={styles.date}>{formatDate(order.createdAt)}</div>
      </div>

      {renderUserInfo}

      <div className={styles.details}>
        <div>
          <p>
            <strong>Address:</strong> {order.deliveryAddress}
          </p>
          <p>
            <strong>Phone:</strong> {order.contactPhone}
          </p>
          <p>
            <strong>Total:</strong> ${totalPrice.toFixed(2)}
          </p>
        </div>
      </div>

      <div className={styles.items}>
        <h4>Order Items:</h4>
        {renderItems}
      </div>
    </div>
  );
};

export default React.memo(OrderCard);
