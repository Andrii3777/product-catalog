import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { auth } from "../fetchers";
import { useSearch } from "../context/SearchContext";
import AuthModal from "./AuthModal";
import styles from "../css/Header.module.css";
import { setAuthModalHandler } from "../helpers/authInterceptorHelper";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { setAuthState } from "../store/slices/authSlice";

const Header: React.FC = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth
  );
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const { searchQuery, setSearchQuery, clearSearch } = useSearch();

  useEffect(() => {
    setAuthModalHandler(setShowAuthModal);
  }, []);

  // Sync searchInput with searchQuery
  useEffect(() => {
    if (searchQuery === "") {
      setSearchInput(""); // Clear input when searchQuery is cleared
    }
  }, [searchQuery]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await auth.verifyAuth();
        dispatch(setAuthState(true));
      } catch (error) {
        console.error("Auth verification failed:", error);
        dispatch(setAuthState(false));
      }
    };

    checkAuth();
  }, [dispatch]);

  const handleAuthClick = () => {
    if (isAuthenticated) {
      auth.logout().then(() => {
        dispatch(setAuthState(false));
      });
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthSuccess = () => {
    dispatch(setAuthState(true));
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      setSearchQuery(searchInput.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleClearSearch = () => {
    clearSearch(); // Clear searchQuery in context
    setSearchInput(""); // Clear input field
  };

  if (isLoading) return null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.leftSection}>
          <Link to="/" className={styles.logo}>
            Product Catalog
          </Link>
        </div>
        <div className={styles.centerSection}>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search products..."
              className={styles.searchInput}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            {searchInput && (
              <button
                className={styles.clearButton}
                onClick={handleClearSearch}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
            <button className={styles.searchButton} onClick={handleSearch}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>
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
