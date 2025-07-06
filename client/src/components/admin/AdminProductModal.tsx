import { useState } from "react";
import styles from "../../css/admin/AdminProductModal.module.css";
import type { Category } from "../../fetchers/categories";
import type { Product } from "../../fetchers/products";
import React from "react";

interface ProductModalProps {
  mode: "create" | "update";
  product?: Product;
  categories: Category[];
  onSubmit: (data: {
    title: string;
    description: string;
    price: number;
    categoryId: string;
  }) => Promise<void>;
  onClose: () => void;
  loading: boolean;
  error: string | null;
}

const AdminProductModal: React.FC<ProductModalProps> = ({
  mode,
  product,
  categories,
  onSubmit,
  onClose,
  loading,
  error,
}) => {
  const [title, setTitle] = useState(product?.title || "Product Title");
  const [description, setDescription] = useState(
    product?.description || "Product Description"
  );
  const [price, setPrice] = useState(product?.price || 0);
  const [categoryId, setCategoryId] = useState(
    product?.categories[0]?.id || categories[0]?.id || ""
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({ title, description, price, categoryId });
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>
        <h2>{mode === "create" ? "Create New Product" : "Update Product"}</h2>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Product title"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Description:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={mode === "create" ? 3 : 5}
              placeholder="Product description"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Price:</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value))}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Category:</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading
              ? mode === "create"
                ? "Creating..."
                : "Updating..."
              : mode === "create"
              ? "Create Product"
              : "Update Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default React.memo(AdminProductModal);
