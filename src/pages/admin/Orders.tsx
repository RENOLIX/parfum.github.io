import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchOrders, updateOrderStatus } from "@/lib/supabase";
import { formatDzd } from "@/lib/utils";
import type { OrderRecord, OrderStatus } from "@/types";
import { StatusBadge } from "./Dashboard";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmé" },
  { value: "shipped", label: "Expédié" },
  { value: "delivered", label: "Livré" },
  { value: "cancelled", label: "Annulé" },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const reload = () => fetchOrders().then(setOrders).catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void reload();
  }, []);

  async function handleStatus(orderId: string, status: OrderStatus) {
    await updateOrderStatus(orderId, status);
    toast.success("Statut mis à jour");
    void reload();
  }

  return (
    <div className="p-8">
      <div className="mb-10">
        <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Ventes</p>
        <h1 className="font-serif text-4xl font-light">Commandes</h1>
      </div>
      <div className="divide-y divide-border border border-border">
        {orders.map((order) => (
          <div key={order.id} className="px-6 py-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <div className="mb-1 flex items-center gap-3">
                  <p className="text-sm font-medium">{order.orderNumber}</p>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-xs text-muted-foreground">{order.customerName} · {order.customerPhone}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {order.shippingAddress.commune}, {order.shippingAddress.wilaya} · {order.shippingAddress.deliveryMethod}
                </p>
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="font-serif text-xl">{formatDzd(order.total)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{order.items.length} article{order.items.length > 1 ? "s" : ""}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {order.items.map((item) => (
                  <span key={item.productId} className="bg-secondary px-2 py-1 text-[10px] tracking-wider">
                    {item.name} x{item.quantity}
                  </span>
                ))}
              </div>
              <select value={order.status} onChange={(event) => void handleStatus(order.id, event.target.value as OrderStatus)} className="cursor-pointer border border-border bg-background px-3 py-1.5 text-xs">
                {STATUS_OPTIONS.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
              </select>
            </div>
          </div>
        ))}
        {orders.length === 0 && <p className="px-6 py-12 text-center text-sm text-muted-foreground">Aucune commande pour l'instant.</p>}
      </div>
    </div>
  );
}
