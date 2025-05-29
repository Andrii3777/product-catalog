import React, { useState } from "react";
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

  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("password123");
  const [name, setName] = useState("John Doe");
  const [error, setError] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      let response;
      if (isLoginMode) {
        response = await auth.login({ email, password });
      } else {
        response = await auth.signup({ email, password, name });
      }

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
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>

        <h2>{isLoginMode ? "Login" : "Sign Up"}</h2>

        <form onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div className={styles.formGroup}>
              <label>Name:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitButton}>
            {isLoginMode ? "Login" : "Sign Up"}
          </button>
        </form>

        <p className={styles.switchModeText}>
          {isLoginMode ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            className={styles.switchModeButton}
            onClick={() => setIsLoginMode(!isLoginMode)}
          >
            {isLoginMode ? "Sign up" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
