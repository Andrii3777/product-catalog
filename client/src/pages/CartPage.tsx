import React, { useCallback, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { cart } from "../fetchers";
import CartItemCard from "../components/CartItemCard";
import OrderModal from "../components/OrderModal";
import styles from "../css/CartPage.module.css";
import type { RootState } from "../store/store";
import type { CartItem } from "../fetchers/cart";

const CartPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CartItem | null>(null);

  const { isAuthenticated, isLoading: isAuthLoading } = useSelector(
    (state: RootState) => state.auth
  );

  const {
    data: cartItems = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["cart"],
    queryFn: () => cart.getCart().then((res) => res.data),
    enabled: isAuthenticated,
  });

  const removeItemMutation = useMutation({
    mutationFn: (productId: string) => cart.removeFromCart(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const updateQuantityMutation = useMutation({
    mutationFn: (data: { productId: string; quantity: number }) =>
      cart.updateCart({
        items: [{ productId: data.productId, quantity: data.quantity }],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: cart.clearCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const handleRemoveItem = useCallback(
    (productId: string) => {
      if (!isAuthenticated) return;
      removeItemMutation.mutate(productId);
    },
    [isAuthenticated, removeItemMutation]
  );

  const handleQuantityChange = useCallback(
    (productId: string, newQuantity: number) => {
      if (!isAuthenticated) return;
      updateQuantityMutation.mutate({ productId, quantity: newQuantity });
    },
    [isAuthenticated, updateQuantityMutation]
  );

  const handleClearCart = useCallback(() => {
    if (!isAuthenticated) return;
    clearCartMutation.mutate();
  }, [isAuthenticated, clearCartMutation]);

  const handleCheckoutItem = useCallback((item: CartItem) => {
    setSelectedItem(item);
    setShowModal(true);
  }, []);

  const handleCheckoutAll = useCallback(() => {
    setSelectedItem(null);
    setShowModal(true);
  }, []);

  const handleOrderCreated = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["cart"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    setShowModal(false);
  }, [queryClient]);

  const calculateTotal = useCallback(() => {
    return cartItems
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2);
  }, [cartItems]);

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (!isAuthenticated) {
    return <div className={styles.error}>Please login to view your cart</div>;
  }

  if (isLoading) return <div className={styles.loading}>Loading cart...</div>;
  if (isError) return <div className={styles.error}>{error.message}</div>;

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
