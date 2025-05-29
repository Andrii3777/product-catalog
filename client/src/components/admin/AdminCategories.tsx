import React, { useState, useEffect } from "react";
import { admin } from "../../fetchers";
import styles from "../../css/admin/AdminCategories.module.css";
import modalStyles from "../../css/admin/AdminCategoriesModal.module.css";
import type { Category } from "../../fetchers/categories";

interface CategoryModalProps {
  mode: "create" | "update";
  initialName?: string;
  initialParentId?: string | null;
  categories: Category[];
  currentCategoryId?: string;
  onSubmit: (name: string, parentId: string | null) => Promise<void>;
  onClose: () => void;
  loading: boolean;
  error: string | null;
}

const CategoryModal: React.FC<CategoryModalProps> = ({
  mode,
  initialName = "",
  initialParentId = null,
  categories,
  currentCategoryId,
  onSubmit,
  onClose,
  loading,
  error,
}) => {
  const [name, setName] = useState(initialName);
  const [parentId, setParentId] = useState<string | null>(initialParentId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSubmit(name, parentId);
  };

  return (
    <div className={modalStyles.modalOverlay}>
      <div className={modalStyles.modal}>
        <button className={modalStyles.closeButton} onClick={onClose}>
          &times;
        </button>
        <h2>{mode === "create" ? "Create New Category" : "Update Category"}</h2>

        <form onSubmit={handleSubmit}>
          <div className={modalStyles.formGroup}>
            <label>Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className={modalStyles.formGroup}>
            <label>Parent Category:</label>
            <select
              value={parentId || ""}
              onChange={(e) => setParentId(e.target.value || null)}
            >
              <option value="">-- Select new parent category --</option>
              {categories
                .filter((cat) => cat.id !== currentCategoryId)
                .map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
            </select>
          </div>

          {error && <p className={modalStyles.error}>{error}</p>}

          <button
            type="submit"
            className={modalStyles.submitButton}
            disabled={loading}
          >
            {loading
              ? mode === "create"
                ? "Creating..."
                : "Updating..."
              : mode === "create"
              ? "Create Category"
              : "Update Category"}
          </button>
        </form>
      </div>
    </div>
  );
};

const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalState, setModalState] = useState({
    mode: "create" as "create" | "update",
    show: false,
    currentCategory: null as Category | null,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const [treeResponse, flatResponse] = await Promise.all([
        admin.categories.getCategories(),
        admin.categories.getFlatCategories(),
      ]);
      setCategories(treeResponse.data);
      setFlatCategories(flatResponse.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (name: string, parentId: string | null) => {
    try {
      setLoading(true);
      await admin.categories.createCategory({
        name,
        parentId: parentId || undefined,
      });
      await fetchCategories();
      setModalState((prev) => ({ ...prev, show: false }));
    } catch (err) {
      console.error(err);
      setError("Failed to create category");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSubmit = async (name: string, parentId: string | null) => {
    const { currentCategory } = modalState;
    if (!currentCategory) return;

    try {
      setLoading(true);
      await admin.categories.updateCategory(currentCategory.id, {
        name,
        parentId,
      });
      await fetchCategories();
      setModalState((prev) => ({ ...prev, show: false }));
    } catch (err) {
      console.error(err);
      setError("Failed to update category");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setLoading(true);
      await admin.categories.deleteCategory(id);
      await fetchCategories();
    } catch (err) {
      console.error(err);
      setError("Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (category: Category) => {
    setModalState({ mode: "update", show: true, currentCategory: category });
  };

  const renderCategory = (category: Category, depth = 0) => (
    <div key={category.id} className={styles.categoryItem}>
      <div className={styles.categoryName}>
        {category.name}
        <div className={styles.categoryActions}>
          <button
            onClick={() => openUpdateModal(category)}
            className={styles.updateButton}
          >
            Update
          </button>
          <button
            onClick={() => handleDelete(category.id)}
            className={styles.deleteButton}
          >
            Delete
          </button>
        </div>
      </div>
      {category.children.length > 0 && (
        <div
          className={styles.childrenContainer}
          style={{ marginLeft: `${depth * 10}px` }}
        >
          <div className={styles.childrenScroller}>
            {category.children.map((child) => renderCategory(child, depth + 1))}
          </div>
        </div>
      )}
    </div>
  );

  if (loading)
    return <div className={styles.loading}>Loading categories...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Categories</h2>
        <button
          onClick={() =>
            setModalState({ mode: "create", show: true, currentCategory: null })
          }
          className={styles.createButton}
        >
          Create New Category
        </button>
      </div>

      <div className={styles.categoriesList}>
        {categories.map((category) => renderCategory(category))}
      </div>

      {modalState.show && (
        <CategoryModal
          mode={modalState.mode}
          initialName={modalState.currentCategory?.name || ""}
          initialParentId={modalState.currentCategory?.parentId || null}
          categories={flatCategories}
          currentCategoryId={modalState.currentCategory?.id}
          onSubmit={
            modalState.mode === "create"
              ? handleCreateSubmit
              : handleUpdateSubmit
          }
          onClose={() => setModalState((prev) => ({ ...prev, show: false }))}
          loading={loading}
          error={error}
        />
      )}
    </div>
  );
};

export default AdminCategories;
