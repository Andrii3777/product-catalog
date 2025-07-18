import React, { useState, useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { admin } from "../../fetchers";
import styles from "../../css/admin/AdminCategories.module.css";
import modalStyles from "../../css/admin/AdminCategoriesModal.module.css";
import type { Category } from "../../fetchers/categories";

const CategoryModal: React.FC<{
  mode: "create" | "update";
  initialName?: string;
  initialParentId?: string | null;
  categories: Category[];
  currentCategoryId?: string;
  onSubmit: (name: string, parentId: string | null) => Promise<void>;
  onClose: () => void;
  isPending: boolean;
  error: string | null;
}> = React.memo(
  ({
    mode,
    initialName = "",
    initialParentId = null,
    categories,
    currentCategoryId,
    onSubmit,
    onClose,
    isPending,
    error,
  }) => {
    const [name, setName] = useState(initialName);
    const [parentId, setParentId] = useState<string | null>(initialParentId);

    React.useEffect(() => {
      setName(initialName);
      setParentId(initialParentId);
    }, [initialName, initialParentId, mode]);

    const isFormValid = useMemo(() => {
      return name.trim() && parentId !== "" && parentId !== null;
    }, [name, parentId]);

    const handleSubmit = useCallback(
      async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;
        await onSubmit(name, parentId);
      },
      [name, parentId, onSubmit, isFormValid]
    );

    const filteredCategories = useMemo(
      () => categories.filter((cat) => cat.id !== currentCategoryId),
      [categories, currentCategoryId]
    );

    return (
      <div className={modalStyles.modalOverlay}>
        <div className={modalStyles.modal}>
          <button className={modalStyles.closeButton} onClick={onClose}>
            &times;
          </button>
          <h2>
            {mode === "create" ? "Create New Category" : "Update Category"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className={modalStyles.formGroup}>
              <label>Name:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isPending}
              />
            </div>

            <div className={modalStyles.formGroup}>
              <label>Parent Category:</label>
              <select
                value={parentId === null ? "" : parentId}
                onChange={(e) => {
                  // Сохраняем как null если выбрана пустая опция
                  setParentId(e.target.value || null);
                }}
                disabled={isPending}
              >
                <option value="" disabled>
                  -- Select parent category --
                </option>
                {filteredCategories.map(({ id, name }) => (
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
              disabled={isPending || !isFormValid}
            >
              {isPending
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
  }
);

const AdminCategories: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalState, setModalState] = useState<{
    mode: "create" | "update";
    show: boolean;
    currentCategory: Category | null;
  }>({
    mode: "create",
    show: false,
    currentCategory: null,
  });

  const {
    data: categoriesData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const [treeResponse, flatResponse] = await Promise.all([
        admin.categories.getCategories(),
        admin.categories.getFlatCategories(),
      ]);
      return {
        tree: treeResponse.data,
        flat: flatResponse.data,
      };
    },
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: ({ name, parentId }: { name: string; parentId?: string }) =>
      admin.categories.createCategory({ name, parentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      name,
      parentId,
    }: {
      id: string;
      name: string;
      parentId: string | null;
    }) => admin.categories.updateCategory(id, { name, parentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => admin.categories.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const handleCreateSubmit = useCallback(
    async (name: string, parentId: string | null) => {
      await createMutation.mutateAsync({
        name,
        parentId: parentId || undefined,
      });
    },
    [createMutation]
  );

  const handleUpdateSubmit = useCallback(
    async (name: string, parentId: string | null) => {
      if (!modalState.currentCategory) return;
      await updateMutation.mutateAsync({
        id: modalState.currentCategory.id,
        name,
        parentId,
      });
    },
    [modalState.currentCategory, updateMutation]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!window.confirm("Are you sure you want to delete this category?"))
        return;
      await deleteMutation.mutateAsync(id);
    },
    [deleteMutation]
  );

  const openUpdateModal = useCallback((category: Category) => {
    setModalState({ mode: "update", show: true, currentCategory: category });
  }, []);

  const openCreateModal = useCallback(() => {
    setModalState({ mode: "create", show: true, currentCategory: null });
  }, []);

  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, show: false }));
  }, []);

  const renderCategory = useCallback(
    (category: Category, depth = 0) => (
      <div key={category.id} className={styles.categoryItem}>
        <div className={styles.categoryName}>
          {category.name}
          <div className={styles.categoryActions}>
            <button
              onClick={() => openUpdateModal(category)}
              className={styles.updateButton}
              disabled={isLoading || deleteMutation.isPending}
            >
              Update
            </button>
            <button
              onClick={() => handleDelete(category.id)}
              className={styles.deleteButton}
              disabled={isLoading || deleteMutation.isPending}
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
              {category.children.map((child) =>
                renderCategory(child, depth + 1)
              )}
            </div>
          </div>
        )}
      </div>
    ),
    [isLoading, deleteMutation.isPending, openUpdateModal, handleDelete]
  );

  const modalProps = useMemo(
    () => ({
      mode: modalState.mode,
      initialName: modalState.currentCategory?.name || "New Category Name",
      initialParentId: modalState.currentCategory?.parentId || null,
      categories: categoriesData?.flat || [],
      currentCategoryId: modalState.currentCategory?.id,
      onSubmit:
        modalState.mode === "create" ? handleCreateSubmit : handleUpdateSubmit,
      onClose: closeModal,
      isPending:
        modalState.mode === "create"
          ? createMutation.isPending
          : updateMutation.isPending,
      error: (modalState.mode === "create"
        ? createMutation.error
        : updateMutation.error) as string | null,
    }),
    [
      modalState,
      categoriesData,
      handleCreateSubmit,
      handleUpdateSubmit,
      closeModal,
      createMutation.isPending,
      updateMutation.isPending,
      createMutation.error,
      updateMutation.error,
    ]
  );

  if (isLoading)
    return <div className={styles.loading}>Loading categories...</div>;
  if (isError) return <div className={styles.error}>{error?.toString()}</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Categories</h2>
        <button
          onClick={openCreateModal}
          className={styles.createButton}
          disabled={isLoading || deleteMutation.isPending}
        >
          Create New Category
        </button>
      </div>

      <div className={styles.categoriesList}>
        {categoriesData?.tree.map((category) => renderCategory(category))}
      </div>

      {modalState.show && <CategoryModal {...modalProps} />}
    </div>
  );
};

export default React.memo(AdminCategories);
