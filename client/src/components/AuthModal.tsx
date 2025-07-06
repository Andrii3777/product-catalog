import React, { useState, useCallback, useEffect } from "react";
import { auth } from "../fetchers";
import styles from "../css/AuthModal.module.css";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setAuthState } from "../store/slices/authSlice";

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onAuthSuccess }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    email: "user@example.com",
    password: "password123",
    name: "John Doe",
  });
  const [error, setError] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setIsSubmitting(true);

      try {
        const response = isLoginMode
          ? await auth.login({
              email: formData.email,
              password: formData.password,
            })
          : await auth.signup(formData);

        dispatch(
          setAuthState({
            isAuthenticated: true,
            user: response.data,
          })
        );

        onAuthSuccess();
        onClose();
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || "Authentication failed");
        } else {
          setError("Authentication failed");
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, isLoginMode, dispatch, onAuthSuccess, onClose]
  );

  const toggleMode = useCallback(() => {
    setIsLoginMode((prev) => !prev);
    setError("");
  }, []);

  // Clear error when switching modes
  useEffect(() => {
    setError("");
  }, [isLoginMode]);

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close modal"
        >
          &times;
        </button>

        <h2>{isLoginMode ? "Login" : "Sign Up"}</h2>

        <form onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div className={styles.formGroup}>
              <label htmlFor="name">Name:</label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              required
              autoComplete={isLoginMode ? "current-password" : "new-password"}
              minLength={6}
            />
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Processing..." : isLoginMode ? "Login" : "Sign Up"}
          </button>
        </form>

        <p className={styles.switchModeText}>
          {isLoginMode ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            className={styles.switchModeButton}
            onClick={toggleMode}
            disabled={isSubmitting}
          >
            {isLoginMode ? "Sign up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default React.memo(AuthModal);
