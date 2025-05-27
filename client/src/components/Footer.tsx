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
            <Link to={PATH.HOME} className={styles.navLink}>
              <div className={styles.iconWithLabel}>
                <Home size={20} />
                <span>Home</span>
              </div>
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.POPULAR} className={styles.navLink}>
              <div className={styles.iconWithLabel}>
                <Star size={20} />
                <span>Popular</span>
              </div>
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.CART} className={styles.navLink}>
              <div className={styles.iconWithLabel}>
                <ShoppingCart size={20} />
                <span>Cart</span>
              </div>
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.ORDERS} className={styles.navLink}>
              <div className={styles.iconWithLabel}>
                <Package size={20} />
                <span>Orders</span>
              </div>
            </Link>
          </li>
          <li className={styles.navItem}>
            <Link to={PATH.ADMIN} className={styles.navLink}>
              <div className={styles.iconWithLabel}>
                <ShieldCheck size={20} />
                <span>Admin</span>
              </div>
            </Link>
          </li>
        </ul>
      </nav>
    </footer>
  );
};

export default Footer;
