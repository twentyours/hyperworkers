import { Routes, Route } from "react-router-dom";
import { Layout } from "@/components/shared/Layout";
import { AdminLayout } from "@/components/shared/AdminLayout";
import { AuthGuard } from "@/components/shared/AuthGuard";
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import FAQPage from "@/pages/FAQPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import CheckoutSuccessPage from "@/pages/CheckoutSuccessPage";
import CheckoutFailPage from "@/pages/CheckoutFailPage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminFAQ from "@/pages/admin/AdminFAQ";
import NotFoundPage from "@/pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:id" element={<ProductDetailPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<AuthGuard><CheckoutPage /></AuthGuard>} />
        <Route path="/checkout/success" element={<AuthGuard><CheckoutSuccessPage /></AuthGuard>} />
        <Route path="/checkout/fail" element={<AuthGuard><CheckoutFailPage /></AuthGuard>} />
      </Route>

      {/* Admin routes — shows 404 for non-admin */}
      <Route element={<AuthGuard requireAdmin><AdminLayout /></AuthGuard>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/faq" element={<AdminFAQ />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
