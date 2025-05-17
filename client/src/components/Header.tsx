import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { auth } from "../fetchers";
import AuthModal from "./AuthModal";
import styles from "../css/Header.module.css";

const Header: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await auth.verifyAuth();
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleAuthClick = () => {
    if (isAuthenticated) {
      auth.logout().then(() => {
        setIsAuthenticated(false);
      });
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  if (loading) return null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.leftSection}>
          <Link to="/" className={styles.logo}>
            Product Catalog
          </Link>
        </div>
        <div className={styles.centerSection}>
          <input
            type="text"
            placeholder="Search products..."
            className={styles.searchInput}
          />
        </div>
        <div className={styles.rightSection}>
          <button className={styles.authButton} onClick={handleAuthClick}>
            {isAuthenticated ? "Logout" : "Login / Sign Up"}
          </button>
        </div>
      </header>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
    </>
  );
};

export default Header;
