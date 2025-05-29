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
    user,
  } = useSelector((state: RootState) => state.auth);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isAuthLoading) {
      if (!isAuthenticated) {
        setMessage("Access denied. You must be logged in to view this page.");
      } else if (user?.role !== "ADMIN") {
        setMessage("Access denied. You must be an admin to view this page.");
      } else {
        setIsAdmin(true);
        setMessage(null);
      }
      setLoading(false);
    }
  }, [isAuthenticated, isAuthLoading, user]);

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (loading) {
    return <div className={styles.loading}>Loading admin dashboard...</div>;
  }

  if (message) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          {message}
          {isAuthenticated && user?.role !== "ADMIN" && (
            <p className={styles.suggestion}>
              Please contact system administrator if you believe this is an
              error.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Admin Dashboard</h1>
      <p className={styles.welcome}>
        Welcome, {user?.email}! You have administrator privileges.
      </p>

      <div className={styles.content}>
        {
          <div className={styles.fullWidthSection}>
            <AdminProducts />
          </div>
        }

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
