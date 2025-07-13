import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { auth } from "../fetchers";
import { useSearch } from "../context/SearchContext";
import AuthModal from "./AuthModal";
import styles from "../css/Header.module.css";
import { setAuthModalHandler } from "../helpers/authInterceptorHelper";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { logout, setAuthState } from "../store/slices/authSlice";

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

  useEffect(() => {
    if (searchQuery === "") {
      setSearchInput("");
    }
  }, [searchQuery]);

  const verifyAuthentication = useCallback(async () => {
    try {
      const response = await auth.verifyAuth();
      dispatch(
        setAuthState({
          isAuthenticated: true,
          user: response.data,
        })
      );
      return true;
    } catch (error) {
      console.error("Auth verification failed:", error);
      dispatch(setAuthState({ isAuthenticated: false, user: null }));
      return false;
    }
  }, [dispatch]);

  useQuery({
    queryKey: ["auth-verify"],
    queryFn: verifyAuthentication,
    enabled: !isAuthenticated,
    staleTime: Infinity,
  });

  const handleAuthClick = useCallback(() => {
    if (isAuthenticated) {
      auth.logout().then(() => {
        dispatch(logout());
      });
    } else {
      setShowAuthModal(true);
    }
  }, [isAuthenticated, dispatch]);

  const handleAuthSuccess = useCallback(() => {
    verifyAuthentication();
  }, [verifyAuthentication]);

  const handleSearch = useCallback(() => {
    if (searchInput.trim()) {
      setSearchQuery(searchInput.trim());
    }
  }, [searchInput, setSearchQuery]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    },
    [handleSearch]
  );

  const handleClearSearch = useCallback(() => {
    clearSearch();
    setSearchInput("");
  }, [clearSearch]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchInput(e.target.value);
    },
    []
  );

  const handleCloseModal = useCallback(() => {
    setShowAuthModal(false);
  }, []);

  const searchIcons = useMemo(
    () => ({
      clearIcon: (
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
      ),
      searchIcon: (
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
      ),
    }),
    []
  );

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
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
            />
            {searchInput && (
              <button
                className={styles.clearButton}
                onClick={handleClearSearch}
              >
                {searchIcons.clearIcon}
              </button>
            )}
            <button className={styles.searchButton} onClick={handleSearch}>
              {searchIcons.searchIcon}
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
          onClose={handleCloseModal}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
    </>
  );
};

export default React.memo(Header);
