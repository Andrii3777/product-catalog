import React, { useState } from "react";
import { orders } from "../fetchers";
import type { CartItem } from "../fetchers/cart/types";
import env from "../configs/config";
import styles from "../css/OrderModal.module.css";

interface OrderModalProps {
  cartItems: CartItem[];
  selectedItem?: CartItem;
  onClose: () => void;
  onOrderCreated: () => void;
}

const OrderModal: React.FC<OrderModalProps> = ({
  cartItems,
  selectedItem,
  onClose,
  onOrderCreated,
}) => {
  const [deliveryAddress, setDeliveryAddress] = useState(
    "123 Main St, New York, NY"
  );
  const [contactPhone, setContactPhone] = useState("+1234567890");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const itemsToOrder = selectedItem ? [selectedItem] : cartItems;
  const totalPrice = itemsToOrder
    .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    .toFixed(2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const cartItemIds = itemsToOrder.map((item) => item.id);
      await orders.createOrder({
        cartItemIds,
        deliveryAddress,
        contactPhone,
      });
      onOrderCreated();
      onClose();
    } catch (err) {
      setError("Failed to create order. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>

        <h2>Checkout</h2>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Delivery Address:</label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Contact Phone:</label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              required
            />
          </div>

          <div className={styles.itemsList}>
            <h3>Order Items:</h3>
            {itemsToOrder.map((item) => (
              <div key={item.id} className={styles.item}>
                <div className={styles.itemImage}>
                  <img
                    src={`${env.BASE_URL}/uploads/previews/${item.product.images[0]?.previewPath}`}
                    alt={item.product.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/images/placeholder-product.png";
                    }}
                  />
                </div>
                <div className={styles.itemInfo}>
                  <h4>{item.product.title}</h4>
                  <p>Quantity: {item.quantity}</p>
                </div>
                <div className={styles.itemPrice}>
                  ${(item.product.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.total}>
            <strong>Total:</strong> ${totalPrice}
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? "Processing..." : "Create Order"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrderModal;
