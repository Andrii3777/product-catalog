import React from "react";
import { Link } from "react-router-dom";
import { PATH } from "../configs/paths";
import styles from "../css/Footer.module.css";

const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <nav className={styles.nav}>
        <ul className={styles.navList}>
          <li className={styles.navItem}>
            <Link to={PATH.HOME} className={styles.navLink}>
              Home Page
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.POPULAR} className={styles.navLink}>
              Popular Products
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.CART} className={styles.navLink}>
              Cart
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.ORDERS} className={styles.navLink}>
              Orders
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.ADMIN} className={styles.navLink}>
              Admin Page
            </Link>
          </li>
        </ul>
      </nav>
    </footer>
  );
};

export default Footer;
