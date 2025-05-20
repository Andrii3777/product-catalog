import React from "react";
import type { Product } from "../fetchers/products/types";
import env from "../configs/config";
import styles from "../css/ProductCard.module.css";
import { Link } from "react-router-dom";

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const previewImage =
    product?.images?.length > 0
      ? `${env.BASE_URL}/uploads/previews/${product.images[0]?.previewPath}`
      : "/images/placeholder-product.png";

  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        <Link to={`/products/${product.id}`}>
          <img
            src={previewImage}
            alt={product.title}
            className={styles.image}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "/images/placeholder-product.png";
            }}
          />
        </Link>
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{product.title}</h3>
        <p className={styles.price}>${product.price}</p>
      </div>
    </div>
  );
};

export default ProductCard;
