import React, { useState, useCallback, useEffect, useMemo } from "react";
import env from "../configs/config";
import styles from "../css/CartItemCard.module.css";
import type { CartItem } from "../fetchers/cart";

interface CartItemCardProps {
  item: CartItem;
  onRemove: (productId: string) => void;
  onQuantityChange: (productId: string, newQuantity: number) => void;
  onCheckout: (item: CartItem) => void;
}

const CartItemCard: React.FC<CartItemCardProps> = ({
  item,
  onRemove,
  onQuantityChange,
  onCheckout,
}) => {
  const [quantity, setQuantity] = useState(item.quantity);

  // Update local quantity when prop changes
  useEffect(() => {
    setQuantity(item.quantity);
  }, [item.quantity]);

  const previewImage = useMemo(
    () =>
      item.product.images.length > 0
        ? `${env.BASE_URL}/uploads/previews/${item.product.images[0]?.previewPath}`
        : "/images/placeholder-product.png",
    [item.product.images]
  );

  const handleQuantityChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newQuantity = Math.max(1, parseInt(e.target.value) || 1);
      setQuantity(newQuantity);
      onQuantityChange(item.product.id, newQuantity);
    },
    [item.product.id, onQuantityChange]
  );

  const handleRemove = useCallback(() => {
    onRemove(item.product.id);
  }, [item.product.id, onRemove]);

  const handleCheckout = useCallback(() => {
    onCheckout(item);
  }, [item, onCheckout]);

  const handleImageError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.src = "/images/placeholder-product.png";
    },
    []
  );

  const totalPrice = useMemo(
    () => (item.product.price * item.quantity).toFixed(2),
    [item.product.price, item.quantity]
  );

  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        <img
          src={previewImage}
          alt={item.product.title}
          className={styles.image}
          onError={handleImageError}
          loading="lazy"
        />
      </div>

      <div className={styles.info}>
        <h3 className={styles.title}>{item.product.title}</h3>

        <div className={styles.quantityControl}>
          <label>Quantity:</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={handleQuantityChange}
            className={styles.quantityInput}
          />
        </div>
      </div>

      <div className={styles.priceSection}>
        <div className={styles.price}>${totalPrice}</div>
        <button onClick={handleRemove} className={styles.deleteButton}>
          Delete
        </button>
        <button className={styles.checkoutButton} onClick={handleCheckout}>
          Checkout this item
        </button>
      </div>
    </div>
  );
};

export default React.memo(CartItemCard);
