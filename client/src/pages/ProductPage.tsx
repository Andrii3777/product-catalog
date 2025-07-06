import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useParams } from "react-router-dom";
import { cart, products } from "../fetchers";
import env from "../configs/config";
import styles from "../css/ProductPage.module.css";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import type { CartResponse } from "../fetchers/cart";
import FeedbackModal from "../components/FeedbackModal";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { MessageSquare, ShoppingCart } from "lucide-react";
import type { ProductDetails } from "../fetchers/products";

const ProductPage: React.FC = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { productId } = useParams<{ productId: string }>();
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInCart, setIsInCart] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const fetchProductAndCart = useCallback(async () => {
    if (!productId) return;

    try {
      setLoading(true);

      const productResponse = await products.getProductById(productId);
      setProduct(productResponse.data);

      try {
        const cartResponse: CartResponse = await cart.getCart();
        const cartItems = cartResponse.data || [];
        setIsInCart(cartItems.some((item) => item.product.id === productId));
      } catch (cartError) {
        console.error("Failed to fetch cart:", cartError);
        setIsInCart(false);
      }
    } catch (err) {
      setError("Failed to load product");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProductAndCart();
  }, [fetchProductAndCart]);

  const handleAddToCart = useCallback(async () => {
    if (!productId || isAddingToCart || !isAuthenticated) return;

    setIsAddingToCart(true);
    try {
      await cart.addToCart({ productId, quantity: 1 });
      setIsInCart(true);
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      setIsAddingToCart(false);
    }
  }, [productId, isAddingToCart, isAuthenticated]);

  const handleFeedbackCreated = useCallback(async () => {
    if (!productId) return;

    try {
      const productResponse = await products.getProductById(productId);
      setProduct(productResponse.data);
    } catch (err) {
      console.error("Failed to refresh product:", err);
    }
  }, [productId]);

  const toggleFeedbackModal = useCallback(() => {
    setShowFeedbackModal((prev) => !prev);
  }, []);

  const sliderSettings = useMemo(
    () => ({
      dots: true,
      infinite: true,
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      adaptiveHeight: true,
    }),
    []
  );

  if (loading) return <div className={styles.loading}>Loading product...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!product) return <div className={styles.error}>Product not found</div>;

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <div className={styles.sliderContainer}>
          {product.images.length > 0 ? (
            <Slider {...sliderSettings}>
              {product.images.map((image, index) => (
                <div key={index} className={styles.slide}>
                  <img
                    src={`${env.BASE_URL}/uploads/originals/${image.originalPath}`}
                    alt={`${product.title} ${index + 1}`}
                    className={styles.productImage}
                    loading="lazy"
                  />
                </div>
              ))}
            </Slider>
          ) : (
            <img
              src="/images/placeholder-product.png"
              alt="No image available"
              className={styles.productImage}
              loading="lazy"
            />
          )}
        </div>

        <div className={styles.description}>
          <h3>Description</h3>
          <p>{product.description}</p>
        </div>
      </div>

      <div className={styles.rightSection}>
        <h1 className={styles.productTitle}>{product.title}</h1>
        <p className={styles.productPrice}>${product.price}</p>

        <div className={styles.buttonGroup}>
          <button
            className={`${styles.addToCartButton} ${
              isInCart ? styles.addedToCart : ""
            }`}
            onClick={handleAddToCart}
            disabled={isAddingToCart || !isAuthenticated}
          >
            <ShoppingCart size={20} style={{ marginRight: 8 }} />
            {!isAuthenticated
              ? "Login to Add to Cart"
              : isInCart
              ? "Added to Cart"
              : "Add to Cart"}
          </button>

          <button
            className={styles.leaveFeedbackButton}
            onClick={toggleFeedbackModal}
            disabled={!isAuthenticated}
          >
            <MessageSquare size={20} style={{ marginRight: 8 }} />
            {!isAuthenticated ? "Login to Leave Feedback" : "Leave Feedback"}
          </button>
        </div>

        <div className={styles.feedbacks}>
          <h3>Customer Reviews</h3>
          {product.feedbacks.length > 0 ? (
            product.feedbacks.map((feedback) => (
              <div key={feedback.id} className={styles.feedback}>
                <div className={styles.feedbackHeader}>
                  <div className={styles.rating}>
                    {"★".repeat(feedback.rating)}
                    {"☆".repeat(5 - feedback.rating)}
                  </div>
                  <span className={styles.feedbackDate}>
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className={styles.feedbackMessage}>{feedback.message}</p>
              </div>
            ))
          ) : (
            <p>No reviews yet</p>
          )}
        </div>
      </div>

      {showFeedbackModal && (
        <FeedbackModal
          productId={productId!}
          onClose={toggleFeedbackModal}
          onFeedbackCreated={handleFeedbackCreated}
        />
      )}
    </div>
  );
};

export default ProductPage;
