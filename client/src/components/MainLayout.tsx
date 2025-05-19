import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import SearchResults from "./SearchResults";
import styles from "../css/MainLayout.module.css";
import { useSearch } from "../context/SearchContext";

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { searchQuery } = useSearch();

  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main}>
        {searchQuery ? <SearchResults /> : children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
