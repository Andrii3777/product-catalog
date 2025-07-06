import React, { useState, useEffect, useCallback, useMemo } from "react";
import { admin } from "../../fetchers";
import { Table, Pagination, Switch, Image, Space, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import env from "../../configs/config";
import styles from "../../css/admin/AdminProducts.module.css";
import type { Category } from "../../fetchers/categories";
import type { Product } from "../../fetchers/products";
import AdminImageModal from "./AdminImageModal";
import AdminProductModal from "./AdminProductModal";

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  });
  const [modalState, setModalState] = useState({
    update: { show: false, currentProduct: null as Product | null },
    create: { show: false },
    image: { show: false, productId: "" },
  });

  const fetchProducts = useCallback(
    async (page: number = 1, limit: number = 5) => {
      try {
        setLoading(true);
        const [productsResponse, categoriesResponse] = await Promise.all([
          admin.products.getAdminProducts(page, limit),
          admin.categories.getFlatCategories(),
        ]);
        setProducts(productsResponse.data.data);
        setCategories(categoriesResponse.data);
        setPagination({
          page,
          limit,
          total: productsResponse.data.pagination.total,
          totalPages: productsResponse.data.pagination.totalPages,
        });
        setError(null);
      } catch (err) {
        setError("Failed to load products");
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handlePageChange = useCallback(
    (page: number, pageSize: number) => {
      fetchProducts(page, pageSize);
    },
    [fetchProducts]
  );

  const handleRecommendChange = useCallback(
    async (product: Product, checked: boolean) => {
      try {
        await (checked
          ? admin.products.recommendProduct(product.id)
          : admin.products.unrecommendProduct(product.id));
        message.success(
          `Product ${checked ? "added to" : "removed from"} recommended`
        );
        fetchProducts(pagination.page, pagination.limit);
      } catch (error) {
        message.error("Failed to update recommendation status");
        console.error(error);
      }
    },
    [fetchProducts, pagination]
  );

  const handleDelete = useCallback(
    async (productId: string) => {
      try {
        await admin.products.deleteProduct(productId);
        message.success("Product deleted successfully");
        fetchProducts(pagination.page, pagination.limit);
      } catch (error) {
        message.error("Failed to delete product");
        console.error(error);
      }
    },
    [fetchProducts, pagination]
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
        setLoading(true);
        await admin.products.updateProduct(
          modalState.update.currentProduct.id,
          data
        );
        message.success("Product updated successfully");
        fetchProducts(pagination.page, pagination.limit);
        setModalState((prev) => ({
          ...prev,
          update: { show: false, currentProduct: null },
        }));
      } catch (error) {
        message.error("Failed to update product");
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [modalState.update.currentProduct, fetchProducts, pagination]
  );

  const handleCreateSubmit = useCallback(
    async (data: {
      title: string;
      description: string;
      price: number;
      categoryId: string;
    }) => {
      try {
        setLoading(true);
        await admin.products.createProduct(data);
        message.success("Product created successfully");
        fetchProducts(pagination.page, pagination.limit);
        setModalState((prev) => ({ ...prev, create: { show: false } }));
      } catch (error) {
        message.error("Failed to create product");
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [fetchProducts, pagination]
  );

  const handleImageUploadSubmit = useCallback(async () => {
    try {
      message.success("Images uploaded successfully");
      fetchProducts(pagination.page, pagination.limit);
      setModalState((prev) => ({
        ...prev,
        image: { show: false, productId: "" },
      }));
    } catch (error) {
      console.error("Failed to upload images:", error);
    }
  }, [fetchProducts, pagination]);

  const columns: ColumnsType<Product> = useMemo(
    () => [
      {
        title: "№",
        key: "index",
        render: (_, __, index) =>
          (pagination.page - 1) * pagination.limit + index + 1,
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
            disabled={loading}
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
              disabled={loading}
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
              disabled={loading}
            >
              Upload Images
            </button>
            <button
              onClick={() => handleDelete(record.id)}
              className={styles.deleteButton}
              disabled={loading}
            >
              Delete
            </button>
          </Space>
        ),
        width: 280,
      },
    ],
    [pagination, loading, handleRecommendChange, handleDelete]
  );

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Products</h2>
        <button
          onClick={() =>
            setModalState((prev) => ({ ...prev, create: { show: true } }))
          }
          className={styles.createButton}
          disabled={loading}
        >
          Create New Product
        </button>
      </div>

      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        loading={loading}
        pagination={false}
        scroll={{ x: 1000 }}
      />

      <div className={styles.pagination}>
        <Pagination
          current={pagination.page}
          pageSize={pagination.limit}
          total={pagination.total}
          onChange={handlePageChange}
          showSizeChanger
          pageSizeOptions={["5", "10", "20", "50", "100"]}
          disabled={loading}
        />
      </div>

      {modalState.create.show && (
        <AdminProductModal
          mode="create"
          categories={categories}
          onSubmit={handleCreateSubmit}
          onClose={() =>
            setModalState((prev) => ({ ...prev, create: { show: false } }))
          }
          loading={loading}
          error={error}
        />
      )}

      {modalState.update.show && modalState.update.currentProduct && (
        <AdminProductModal
          mode="update"
          product={modalState.update.currentProduct}
          categories={categories}
          onSubmit={handleUpdateSubmit}
          onClose={() =>
            setModalState((prev) => ({
              ...prev,
              update: { show: false, currentProduct: null },
            }))
          }
          loading={loading}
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
