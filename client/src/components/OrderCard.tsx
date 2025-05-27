import React from "react";
import env from "../configs/config";
import styles from "../css/OrderCard.module.css";
import type { Order } from "../fetchers/orders/types";
import type { AdminOrder } from "../fetchers/admin/orders";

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
  console.log(order);
  const totalPrice = order.items.reduce(
    (sum, item) => sum + Number(item.totalPrice),
    0
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onStatusChange) {
      onStatusChange(order.id, e.target.value);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.status}>
          Status:
          {isAdmin ? (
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
          ) : (
            <span className={styles[order.status]}>{order.status}</span>
          )}
        </div>
        <div className={styles.date}>{formatDate(order.createdAt)}</div>
      </div>

      {isAdmin && "user" in order && (
        <div className={styles.userInfo}>
          <p>
            <strong>Customer:</strong> {order.user.name} ({order.user.email})
          </p>
        </div>
      )}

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
        {order.items.map((item) => (
          <div key={item.id} className={styles.item}>
            <div className={styles.itemImage}>
              <img
                src={`${env.BASE_URL}/uploads/previews/${item?.product?.images[0]?.previewPath}`}
                alt={item.productTitle}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "/images/placeholder-product.png";
                }}
              />
            </div>
            <div className={styles.itemInfo}>
              <h5>{item.productTitle}</h5>
              <p>Quantity: {item.quantity}</p>
            </div>
            <div className={styles.itemPrice}>${item.productPrice}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderCard;
