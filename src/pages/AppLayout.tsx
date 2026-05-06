import { Outlet } from "react-router-dom";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-36">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
