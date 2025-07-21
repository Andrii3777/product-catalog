import React, { useState, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { admin } from "../../fetchers";
import { Table, Pagination, Switch, Image, Space, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import env from "../../configs/config";
import styles from "../../css/admin/AdminProducts.module.css";
import type { Product } from "../../fetchers/products";
import AdminImageModal from "./AdminImageModal";
import AdminProductModal from "./AdminProductModal";

const AdminProducts: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalState, setModalState] = useState({
    update: { show: false, currentProduct: null as Product | null },
    create: { show: false },
    image: { show: false, productId: "" },
  });

  const [paginationParams, setPaginationParams] = useState({
    current: 1,
    pageSize: 5,
  });

  const {
    data: productsData,
    isLoading: isProductsLoading,
    error: productsError,
    refetch,
  } = useQuery({
    queryKey: [
      "adminProducts",
      paginationParams.current,
      paginationParams.pageSize,
    ],
    queryFn: async () => {
      const response = await admin.products.getAdminProducts(
        paginationParams.current,
        paginationParams.pageSize
      );
      return response.data;
    },
  });

  const {
    data: categories,
    isLoading: isCategoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ["adminCategories"],
    queryFn: async () => {
      const response = await admin.categories.getFlatCategories();
      return response.data;
    },
    staleTime: 60 * 1000,
  });

  const handlePageChange = useCallback((page: number, pageSize: number) => {
    setPaginationParams({ current: page, pageSize });
  }, []);

  const handleRecommendChange = useCallback(
    async (product: Product, checked: boolean) => {
      try {
        queryClient.setQueryData(
          ["products"],
          (oldData: { data: Product[] } | null) => {
            if (!oldData) return oldData;

            return {
              ...oldData,
              data: oldData.data.map((p: Product) =>
                p.id === product.id ? { ...p, isRecommended: checked } : p
              ),
            };
          }
        );

        await (checked
          ? admin.products.recommendProduct(product.id)
          : admin.products.unrecommendProduct(product.id));

        message.success(
          `Product ${checked ? "added to" : "removed from"} recommended`
        );

        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      } catch (error) {
        queryClient.invalidateQueries({ queryKey: ["products"] });
        message.error("Failed to update recommendation status");
        console.error(error);
      }
    },
    [queryClient]
  );

  const isLoading = isProductsLoading || isCategoriesLoading;
  const error = productsError || categoriesError;

  const handleCreateModalOpen = useCallback(() => {
    refetchCategories();
    setModalState((prev) => ({ ...prev, create: { show: true } }));
  }, [refetchCategories]);

  const handleDelete = useCallback(
    async (productId: string) => {
      try {
        await admin.products.deleteProduct(productId);
        message.success("Product deleted successfully");

        if (productsData?.data.length === 1 && paginationParams.current > 1) {
          setPaginationParams((prev) => ({
            ...prev,
            current: prev.current - 1,
          }));
        } else {
          refetch();
        }
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
        queryClient.invalidateQueries({ queryKey: ["popularProducts"] });
      } catch (error) {
        message.error("Failed to delete product");
        console.error(error);
      }
    },
    [productsData?.data.length, paginationParams, queryClient, refetch]
  );

  const handleUpdateSubmit = useCallback(
    async (data: {
      title: string;
      description: string;
      price: number;
      categoryId: string;
    }) => {
      if (!modalState.update.currentProduct) return;

      try {
        await admin.products.updateProduct(
          modalState.update.currentProduct.id,
          data
        );
        message.success("Product updated successfully");
        refetch();
        setModalState((prev) => ({
          ...prev,
          update: { show: false, currentProduct: null },
        }));
      } catch (error) {
        message.error("Failed to update product");
        console.error(error);
      }
    },
    [modalState.update.currentProduct, refetch]
  );

  const handleCreateSubmit = useCallback(
    async (data: {
      title: string;
      description: string;
      price: number;
      categoryId: string;
    }) => {
      try {
        await admin.products.createProduct(data);
        message.success("Product created successfully");
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
        queryClient.invalidateQueries({ queryKey: ["popularProducts"] });

        setModalState((prev) => ({ ...prev, create: { show: false } }));
      } catch (error) {
        message.error("Failed to create product");
        console.error(error);
      }
    },
    [refetch]
  );

  const handleImageUploadSubmit = useCallback(async () => {
    try {
      message.success("Images uploaded successfully");
      refetch();
      setModalState((prev) => ({
        ...prev,
        image: { show: false, productId: "" },
      }));
    } catch (error) {
      console.error("Failed to upload images:", error);
    }
  }, [refetch]);

  const columns: ColumnsType<Product> = useMemo(
    () => [
      {
        title: "№",
        key: "index",
        render: (_, __, index) =>
          (paginationParams.current - 1) * paginationParams.pageSize +
          index +
          1,
        width: 50,
      },
      {
        title: "Image",
        dataIndex: "images",
        key: "image",
        render: (images) => (
          <Image
            width={50}
            src={
              images.length > 0
                ? `${env.BASE_URL}/uploads/previews/${images[0]?.previewPath}`
                : "/images/placeholder-product.png"
            }
            fallback="/images/placeholder-product.png"
            preview={false}
          />
        ),
        width: 80,
      },
      {
        title: "Title",
        dataIndex: "title",
        key: "title",
        sorter: (a, b) => a.title.localeCompare(b.title),
        width: 150,
      },
      {
        title: "Description",
        dataIndex: "description",
        key: "description",
        ellipsis: true,
        width: 250,
      },
      {
        title: "Price",
        dataIndex: "price",
        key: "price",
        render: (price) => `$${price}`,
        sorter: (a, b) => a.price - b.price,
        width: 100,
      },
      {
        title: "Views",
        dataIndex: "views",
        key: "views",
        sorter: (a, b) => a.views - b.views,
        width: 100,
      },
      {
        title: "Recommended",
        dataIndex: "isRecommended",
        key: "isRecommended",
        render: (isRecommended, record) => (
          <Switch
            checked={isRecommended}
            onChange={(checked) => handleRecommendChange(record, checked)}
            disabled={isLoading}
          />
        ),
        width: 150,
      },
      {
        title: "Updated At",
        dataIndex: "updatedAt",
        key: "updatedAt",
        render: (date) => new Date(date).toLocaleString(),
        width: 180,
      },
      {
        title: "Actions",
        key: "actions",
        render: (_, record) => (
          <Space size="middle">
            <button
              onClick={() =>
                setModalState((prev) => ({
                  ...prev,
                  update: { show: true, currentProduct: record },
                }))
              }
              className={styles.updateButton}
              disabled={isLoading}
            >
              Update
            </button>
            <button
              onClick={() =>
                setModalState((prev) => ({
                  ...prev,
                  image: { show: true, productId: record.id },
                }))
              }
              className={styles.uploadButton}
              disabled={isLoading}
            >
              Upload Images
            </button>
            <button
              onClick={() => handleDelete(record.id)}
              className={styles.deleteButton}
              disabled={isLoading}
            >
              Delete
            </button>
          </Space>
        ),
        width: 280,
      },
    ],
    [paginationParams, isLoading, handleRecommendChange, handleDelete]
  );

  if (error) {
    return <div className={styles.error}>{error.message}</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Products</h2>
        <button
          onClick={handleCreateModalOpen}
          className={styles.createButton}
          disabled={isLoading}
        >
          Create New Product
        </button>
      </div>

      <Table
        columns={columns}
        dataSource={productsData?.data || []}
        rowKey="id"
        loading={isLoading}
        pagination={false}
        scroll={{ x: 1000 }}
      />

      <div className={styles.pagination}>
        <Pagination
          current={paginationParams.current}
          pageSize={paginationParams.pageSize}
          total={productsData?.pagination?.total || 0}
          onChange={handlePageChange}
          showSizeChanger
          pageSizeOptions={["5", "10", "20", "50", "100"]}
          disabled={isLoading}
        />
      </div>

      {modalState.create.show && (
        <AdminProductModal
          mode="create"
          categories={categories || []}
          onSubmit={handleCreateSubmit}
          onClose={() =>
            setModalState((prev) => ({ ...prev, create: { show: false } }))
          }
          loading={isLoading}
          error={error}
        />
      )}

      {modalState.update.show && modalState.update.currentProduct && (
        <AdminProductModal
          mode="update"
          product={modalState.update.currentProduct}
          categories={categories || []}
          onSubmit={handleUpdateSubmit}
          onClose={() =>
            setModalState((prev) => ({
              ...prev,
              update: { show: false, currentProduct: null },
            }))
          }
          loading={isLoading}
          error={error}
        />
      )}

      {modalState.image.show && (
        <AdminImageModal
          productId={modalState.image.productId}
          onClose={() =>
            setModalState((prev) => ({
              ...prev,
              image: { show: false, productId: "" },
            }))
          }
          onSubmit={handleImageUploadSubmit}
        />
      )}
    </div>
  );
};

export default React.memo(AdminProducts);
