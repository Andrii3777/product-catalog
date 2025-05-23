import React, { useEffect, useState } from "react";
import { cart } from "../fetchers";
import type { CartItem } from "../fetchers/cart/types";
import CartItemCard from "../components/CartItemCard";
import OrderModal from "../components/OrderModal";
import styles from "../css/CartPage.module.css";

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CartItem | null>(null);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await cart.getCart();
      setCartItems(response.data);
    } catch (err) {
      setError("Failed to load cart. Please login and try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      await cart.removeFromCart(productId);
      setCartItems((prev) =>
        prev.filter((item) => item.product.id !== productId)
      );
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const handleQuantityChange = async (
    productId: string,
    newQuantity: number
  ) => {
    try {
      await cart.updateCart({
        items: [{ productId, quantity: newQuantity }],
      });
      setCartItems((prev) =>
        prev.map((item) =>
          item.product.id === productId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  const handleClearCart = async () => {
    try {
      await cart.clearCart();
      setCartItems([]);
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  const handleCheckoutItem = (item: CartItem) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleCheckoutAll = () => {
    setSelectedItem(null);
    setShowModal(true);
  };

  const handleOrderCreated = () => {
    fetchCart(); // Refresh cart after order is created
  };

  const calculateTotal = () => {
    return cartItems
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2);
  };

  if (loading) return <div className={styles.loading}>Loading cart...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Your Shopping Cart</h1>

      <div className={styles.controls}>
        <button
          onClick={handleClearCart}
          className={styles.clearButton}
          disabled={cartItems.length === 0}
        >
          Clear Cart
        </button>
      </div>

      <div className={styles.itemsList}>
        {cartItems.length === 0 ? (
          <p className={styles.emptyMessage}>Your cart is empty</p>
        ) : (
          cartItems.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              onRemove={handleRemoveItem}
              onQuantityChange={handleQuantityChange}
              onCheckout={handleCheckoutItem}
            />
          ))
        )}
      </div>

      {cartItems.length > 0 && (
        <div className={styles.summary}>
          <div className={styles.total}>
            Total: <span>${calculateTotal()}</span>
          </div>
          <button className={styles.checkoutButton} onClick={handleCheckoutAll}>
            Checkout All Items
          </button>
        </div>
      )}

      {showModal && (
        <OrderModal
          cartItems={cartItems}
          selectedItem={selectedItem || undefined}
          onClose={() => setShowModal(false)}
          onOrderCreated={handleOrderCreated}
        />
      )}
    </div>
  );
};

export default CartPage;
