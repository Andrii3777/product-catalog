import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/MainLayout";
import HomePage from "./pages/HomePage";
import { PATH } from "./configs/paths";
import PopularProductsPage from "./pages/PopularProductsPage";
import { SearchProvider } from "./context/SearchContext";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import AdminPage from "./pages/AdminPage";

function App() {
  return (
    <BrowserRouter>
      <SearchProvider>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Navigate to={PATH.HOME} />} />
            <Route path={PATH.HOME} element={<HomePage />} />
            <Route path={PATH.CART} element={<CartPage />} />
            <Route path={PATH.ORDERS} element={<OrdersPage />} />
            <Route path={PATH.PRODUCT} element={<ProductPage />} />
            <Route path={PATH.ADMIN} element={<AdminPage />} />
            <Route path={PATH.POPULAR} element={<PopularProductsPage />} />
          </Routes>
        </MainLayout>
      </SearchProvider>
    </BrowserRouter>
  );
}

export default App;
