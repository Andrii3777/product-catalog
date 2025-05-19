import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/MainLayout";
import HomePage from "./pages/HomePage";
import { PATH } from "./configs/paths";
import PopularProductsPage from "./pages/PopularProductsPage";

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to={PATH.HOME} />} />
          <Route path={PATH.HOME} element={<HomePage />} />
          <Route path={PATH.CART} element={<div>Cart Page</div>} />
          <Route path={PATH.ORDERS} element={<div>Orders Page</div>} />
          <Route path={PATH.PRODUCT} element={<div>Product Page</div>} />
          <Route path={PATH.ADMIN} element={<div>Admin Page</div>} />
          <Route path={PATH.POPULAR} element={<PopularProductsPage />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
