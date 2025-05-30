import React, { useState, useEffect } from "react";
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
  const [updateModalState, setUpdateModalState] = useState({
    show: false,
    currentProduct: null as Product | null,
  });
  const [createModalState, setCreateModalState] = useState({
    show: false,
  });
  const [imageModalState, setImageModalState] = useState({
    show: false,
    productId: "",
  });

  const fetchProducts = async (page: number = 1, limit: number = 5) => {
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
    } catch (err) {
      setError("Failed to load products");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handlePageChange = (page: number, pageSize: number) => {
    fetchProducts(page, pageSize);
  };

  const handleRecommendChange = async (product: Product, checked: boolean) => {
    try {
      if (checked) {
        await admin.products.recommendProduct(product.id);
      } else {
        await admin.products.unrecommendProduct(product.id);
      }
      message.success(
        `Product ${checked ? "added to" : "removed from"} recommended`
      );
      fetchProducts(pagination.page, pagination.limit);
    } catch (error) {
      message.error("Failed to update recommendation status");
      console.error(error);
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      await admin.products.deleteProduct(productId);
      message.success("Product deleted successfully");
      fetchProducts(pagination.page, pagination.limit);
    } catch (error) {
      message.error("Failed to delete product");
      console.error(error);
    }
  };

  const handleUpdateSubmit = async (data: {
    title: string;
    description: string;
    price: number;
    categoryId: string;
  }) => {
    if (!updateModalState.currentProduct) return;

    try {
      setLoading(true);
      await admin.products.updateProduct(
        updateModalState.currentProduct.id,
        data
      );
      message.success("Product updated successfully");
      fetchProducts(pagination.page, pagination.limit);
      setUpdateModalState({ show: false, currentProduct: null });
    } catch (error) {
      message.error("Failed to update product");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (data: {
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
      setCreateModalState({ show: false });
    } catch (error) {
      message.error("Failed to create product");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUploadSubmit = async () => {
    try {
      message.success("Images uploaded successfully");
      fetchProducts(pagination.page, pagination.limit);
      setImageModalState({ show: false, productId: "" });
    } catch (error) {
      console.error("Failed to upload images:", error);
    }
  };

  const columns: ColumnsType<Product> = [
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
        />
      ),
      width: 150,
    },
    /* {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleString(),
      width: 180,
    }, */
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
              setUpdateModalState({ show: true, currentProduct: record })
            }
            className={styles.updateButton}
          >
            Update
          </button>
          <button
            onClick={() =>
              setImageModalState({ show: true, productId: record.id })
            }
            className={styles.uploadButton}
          >
            Upload Images
          </button>
          <button
            onClick={() => handleDelete(record.id)}
            className={styles.deleteButton}
          >
            Delete
          </button>
        </Space>
      ),
      width: 280,
    },
  ];

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Products</h2>
        <button
          onClick={() => setCreateModalState({ show: true })}
          className={styles.createButton}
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
        />
      </div>
      {createModalState.show && (
        <AdminProductModal
          mode="create"
          categories={categories}
          onSubmit={handleCreateSubmit}
          onClose={() => setCreateModalState({ show: false })}
          loading={loading}
          error={error}
        />
      )}

      {updateModalState.show && updateModalState.currentProduct && (
        <AdminProductModal
          mode="update"
          product={updateModalState.currentProduct}
          categories={categories}
          onSubmit={handleUpdateSubmit}
          onClose={() =>
            setUpdateModalState({ show: false, currentProduct: null })
          }
          loading={loading}
          error={error}
        />
      )}
      {imageModalState.show && (
        <AdminImageModal
          productId={imageModalState.productId}
          onClose={() => setImageModalState({ show: false, productId: "" })}
          onSubmit={handleImageUploadSubmit}
        />
      )}
    </div>
  );
};

export default AdminProducts;
