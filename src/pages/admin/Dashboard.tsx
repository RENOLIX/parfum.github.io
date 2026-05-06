import { useEffect, useState } from "react";
import { Package, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { fetchAdminProducts, fetchAdminUsers, fetchOrders } from "@/lib/supabase";
import { formatDzd } from "@/lib/utils";
import type { AdminUserRecord, OrderRecord, ProductRecord } from "@/types";

export default function AdminDashboard() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);

  useEffect(() => {
    void fetchAdminProducts().then(setProducts).catch(() => setProducts([]));
    void fetchOrders().then(setOrders).catch(() => setOrders([]));
    void fetchAdminUsers().then(setUsers).catch(() => setUsers([]));
  }, []);

  const stats = [
    { label: "Parfums", value: products.length, icon: Package, sub: `${products.filter((p) => p.active).length} actifs` },
    { label: "Commandes", value: orders.length, icon: ShoppingBag, sub: `${orders.filter((o) => o.status === "pending").length} en attente` },
    { label: "Utilisateurs", value: users.length, icon: Users, sub: `${users.filter((u) => u.role === "admin").length} admins` },
    { label: "Revenu Total", value: formatDzd(orders.reduce((sum, order) => sum + order.total, 0)), icon: TrendingUp, sub: "Toutes commandes" },
  ];

  return (
    <div className="p-8">
      <div className="mb-10">
        <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Bienvenue</p>
        <h1 className="font-serif text-4xl font-light">Tableau de bord</h1>
      </div>
      <div className="mb-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-border bg-card p-6">
            <div className="mb-4 flex items-start justify-between">
              <p className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">{stat.label}</p>
              <stat.icon size={16} strokeWidth={1.5} className="text-accent" />
            </div>
            <p className="mb-1 font-serif text-3xl">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.sub}</p>
          </div>
        ))}
      </div>
      <h2 className="mb-6 font-serif text-2xl font-light">Dernières commandes</h2>
      <div className="divide-y divide-border border border-border">
        {orders.slice(0, 5).map((order) => (
          <div key={order.id} className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-sm font-medium">{order.orderNumber}</p>
              <p className="text-xs text-muted-foreground">{order.customerName}</p>
            </div>
            <div className="text-right">
              <p className="font-serif text-sm">{formatDzd(order.total)}</p>
              <StatusBadge status={order.status} />
            </div>
          </div>
        ))}
        {orders.length === 0 && <p className="px-6 py-12 text-center text-sm text-muted-foreground">Aucune commande pour l'instant.</p>}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    shipped: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  };
  const labels: Record<string, string> = {
    pending: "En attente",
    confirmed: "Confirmé",
    shipped: "Expédié",
    delivered: "Livré",
    cancelled: "Annulé",
  };
  return <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider ${map[status] ?? "bg-secondary"}`}>{labels[status] ?? status}</span>;
}
