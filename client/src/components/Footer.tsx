import React from "react";
import { Link } from "react-router-dom";
import { PATH } from "../configs/paths";
import styles from "../css/Footer.module.css";
import { Home, ShoppingCart, Package, Star, ShieldCheck } from "lucide-react";

const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <nav className={styles.nav}>
        <ul className={styles.navList}>
          <li className={styles.navItem}>
            <Link to={PATH.HOME} className={styles.navLink} title="Home">
              <Home size={20} />
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link
              to={PATH.POPULAR}
              className={styles.navLink}
              title="Popular products"
            >
              <Star size={20} />
            </Link>
          </li>
          <li className={styles.navItem} title="Cart">
            <Link to={PATH.CART} className={styles.navLink}>
              <ShoppingCart size={20} />
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.ORDERS} className={styles.navLink} title="Orders">
              <Package size={20} />
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.ADMIN} className={styles.navLink} title="Admin">
              <ShieldCheck size={20} />
            </Link>
          </li>
        </ul>
      </nav>
    </footer>
  );
};

export default Footer;
