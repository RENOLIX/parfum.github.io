import { BrowserRouter, Route, Routes } from "react-router-dom";
import { DefaultProviders } from "./components/providers/default";
import AppLayout from "./pages/AppLayout";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminHero from "./pages/admin/Hero";
import AdminOrders from "./pages/admin/Orders";
import AdminProducts from "./pages/admin/Products";
import AdminUsers from "./pages/admin/Users";
import AuthCallback from "./pages/auth/Callback";
import Checkout from "./pages/checkout/page";
import Collection from "./pages/collection/page";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ProductPage from "./pages/product/page";
import ArtDuParfum from "./pages/ArtDuParfum";

export default function App() {
  return (
    <DefaultProviders>
      <BrowserRouter basename="/parfum.github.io">
        <Routes>
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route element={<AppLayout />}>
            <Route path="/" element={<Index />} />
            <Route path="/art-du-parfum" element={<ArtDuParfum />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/checkout" element={<Checkout />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="hero" element={<AdminHero />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </DefaultProviders>
  );
}
