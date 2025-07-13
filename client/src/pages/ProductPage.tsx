import React, { useCallback, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { cart, products } from "../fetchers";
import env from "../configs/config";
import styles from "../css/ProductPage.module.css";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { MessageSquare, ShoppingCart } from "lucide-react";
import FeedbackModal from "../components/FeedbackModal";

const ProductPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { productId } = useParams<{ productId: string }>();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const {
    data: product,
    isLoading: productLoading,
    isError: productError,
    error: productFetchError,
  } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => products.getProductById(productId!).then((res) => res.data),
    enabled: !!productId,
  });

  const { data: cartItems = [], isFetching: isCartFetching } = useQuery({
    queryKey: ["cart"],
    queryFn: () => cart.getCart().then((res) => res.data || []),
    enabled: isAuthenticated && !!productId,
  });

  const addToCartMutation = useMutation({
    mutationFn: () => cart.addToCart({ productId: productId!, quantity: 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const isInCart = useMemo(() => {
    return cartItems.some((item) => item.product.id === productId);
  }, [cartItems, productId]);

  const handleAddToCart = useCallback(() => {
    if (!productId || !isAuthenticated) return;
    addToCartMutation.mutate();
  }, [productId, isAuthenticated, addToCartMutation]);

  const handleFeedbackCreated = useCallback(() => {
    if (!productId) return;
    queryClient.invalidateQueries({ queryKey: ["product", productId] });
  }, [productId, queryClient]);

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

  if (productLoading)
    return <div className={styles.loading}>Loading product...</div>;
  if (productError)
    return <div className={styles.error}>{productFetchError.message}</div>;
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
            disabled={
              addToCartMutation.isPending || !isAuthenticated || isCartFetching
            }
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
