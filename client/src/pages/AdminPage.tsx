import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import AdminCategories from "../components/admin/AdminCategories";
import styles from "../css/admin/AdminPage.module.css";
import type { RootState } from "../store/store";
import AdminOrders from "../components/admin/AdminOrders";
import AdminProducts from "../components/admin/AdminProducts";

const AdminPage: React.FC = () => {
  const {
    isAuthenticated,
    isLoading: isAuthLoading,
    /* user, */
  } = useSelector((state: RootState) => state.auth);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoading) {
      if (!isAuthenticated /*  || user?.role !== "admin" */) {
        setError("Access denied. You must be an admin to view this page.");
        setLoading(false);
        return;
      }

      setError(null);
      setLoading(false);
    }
  }, [isAuthenticated, isAuthLoading /* , user */]);

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (loading) {
    return <div className={styles.loading}>Loading admin dashboard...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Admin Dashboard</h1>

      <div className={styles.content}>
        <div className={styles.fullWidthSection}>
          <AdminProducts />
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.bottomLeft}>
            <AdminOrders />
          </div>
          <div className={styles.bottomRight}>
            <AdminCategories />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
