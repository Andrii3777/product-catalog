import React from "react";
import { Link } from "react-router-dom";
import styles from "../css/Header.module.css";

const Header: React.FC = () => {
  return (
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
        <button className={styles.authButton}>Login / Sign Up</button>
      </div>
    </header>
  );
};

export default Header;
