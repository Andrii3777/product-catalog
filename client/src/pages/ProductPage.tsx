import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { products } from "../fetchers";
import type { ProductDetails } from "../fetchers/products/types";
import env from "../configs/config";
import styles from "../css/ProductPage.module.css";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const ProductPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await products.getProductById(productId!);
        console.log("response: ", response);
        setProduct(response.data);
      } catch (err) {
        setError("Failed to load product");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
  };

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
                  />
                </div>
              ))}
            </Slider>
          ) : (
            <img
              src="/images/placeholder-product.png"
              alt="No image available"
              className={styles.productImage}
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

        <button className={styles.addToCartButton}>Add to Cart</button>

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
    </div>
  );
};

export default ProductPage;
