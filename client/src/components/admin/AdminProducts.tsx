import React, { useEffect, useState } from "react";
import { admin } from "../../fetchers";
import { Table, Pagination, Switch, Image, Space, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import env from "../../configs/config";
import styles from "../../css/admin/AdminProducts.module.css";
import type { Product } from "../../fetchers/products";

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  });

  const fetchProducts = async (page: number = 1, limit: number = 5) => {
    try {
      setLoading(true);
      const response = await admin.products.getAdminProducts(page, limit);
      setProducts(response.data.data);
      setPagination({
        page,
        limit,
        total: response.data.pagination.total,
        totalPages: response.data.pagination.totalPages,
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
            /* onClick={() => openUpdateModal(record)} */
            className={styles.updateButton}
          >
            Update
          </button>
          <button
            onClick={() => handleDelete(record.id)}
            className={styles.deleteButton}
          >
            Delete
          </button>
        </Space>
      ),
      width: 180,
    },
  ];

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        loading={loading}
        pagination={false}
        /* scroll={{ x: 1500 }} */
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
    </div>
  );
};

export default AdminProducts;
