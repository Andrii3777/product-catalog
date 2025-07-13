import React from "react";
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

  const isAdmin = !isAuthLoading && isAuthenticated && user?.role === "ADMIN";
  const showUnauthenticatedMessage = !isAuthLoading && !isAuthenticated;
  const showUnauthorizedMessage = !isAuthLoading && isAuthenticated && !isAdmin;

  if (isAuthLoading) {
    return <div className={styles.loading}>Checking authentication...</div>;
  }

  if (showUnauthenticatedMessage) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          Access denied. You must be logged in to view this page.
        </div>
      </div>
    );
  }

  if (showUnauthorizedMessage) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          Access denied. You must be an admin to view this page.
          <p className={styles.suggestion}>
            Please contact system administrator if you believe this is an error.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Admin Dashboard</h1>
      <p className={styles.welcome}>
        Welcome, {user?.email}! You have administrator privileges.
      </p>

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
