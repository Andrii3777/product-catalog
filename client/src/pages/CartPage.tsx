import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { cart } from "../fetchers";
import CartItemCard from "../components/CartItemCard";
import OrderModal from "../components/OrderModal";
import styles from "../css/CartPage.module.css";
import type { RootState } from "../store/store";
import type { CartItem } from "../fetchers/cart";

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CartItem | null>(null);

  const { isAuthenticated, isLoading: isAuthLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await cart.getCart();
      setCartItems(response.data);
      setError(null);
    } catch (err) {
      setError("Failed to load cart. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      setError("Please login to view your cart");
      setLoading(false);
      return;
    }

    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, isAuthLoading, fetchCart]);

  const handleRemoveItem = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) return;

      try {
        await cart.removeFromCart(productId);
        setCartItems((prev) =>
          prev.filter((item) => item.product.id !== productId)
        );
      } catch (error) {
        console.error("Failed to remove item:", error);
      }
    },
    [isAuthenticated]
  );

  const handleQuantityChange = useCallback(
    async (productId: string, newQuantity: number) => {
      if (!isAuthenticated) return;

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
    },
    [isAuthenticated]
  );

  const handleClearCart = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      await cart.clearCart();
      setCartItems([]);
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  }, [isAuthenticated]);

  const handleCheckoutItem = useCallback((item: CartItem) => {
    setSelectedItem(item);
    setShowModal(true);
  }, []);

  const handleCheckoutAll = useCallback(() => {
    setSelectedItem(null);
    setShowModal(true);
  }, []);

  const handleOrderCreated = useCallback(() => {
    fetchCart();
  }, [fetchCart]);

  const calculateTotal = useCallback(() => {
    return cartItems
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2);
  }, [cartItems]);

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (loading) return <div className={styles.loading}>Loading cart...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Your Shopping Cart</h1>

      <div className={styles.controls}>
        <button
          onClick={handleClearCart}
          className={styles.clearButton}
          disabled={cartItems.length === 0 || !isAuthenticated}
        >
          Clear Cart
        </button>
      </div>

      <div className={styles.itemsList}>
        {cartItems.length === 0 ? (
          <p className={styles.emptyMessage}>
            {isAuthenticated
              ? "Your cart is empty"
              : "Please login to view your cart"}
          </p>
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

      {cartItems.length > 0 && isAuthenticated && (
        <div className={styles.summary}>
          <div className={styles.total}>
            Total: <span>${calculateTotal()}</span>
          </div>
          <button className={styles.checkoutButton} onClick={handleCheckoutAll}>
            Checkout All Items
          </button>
        </div>
      )}

      {showModal && isAuthenticated && (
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
