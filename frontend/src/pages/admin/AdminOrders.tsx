import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { api } from "@/lib/api";

interface Order {
  id: string;
  totalAmount: number;
  status: string;
  address: string;
  phone: string;
  createdAt: string;
  user: { id: string; name: string; email: string };
  items: Array<{
    id: string;
    quantity: number;
    size: string | null;
    color: string | null;
    price: number;
    product: { name: string; images: string[] };
  }>;
}

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

const STATUSES = ["PENDING", "PAID", "SHIPPING", "DELIVERED", "CANCELLED"];
const STATUS_LABELS: Record<string, string> = {
  PENDING: "대기", PAID: "결제 완료", SHIPPING: "배송 중", DELIVERED: "배송 완료", CANCELLED: "취소"
};
const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800", PAID: "bg-blue-100 text-blue-800",
  SHIPPING: "bg-purple-100 text-purple-800", DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = () => {
    api.get<{ orders: Order[] }>("/admin/orders")
      .then((data) => setOrders(data.orders))
      .catch(() => {});
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await api.put(`/admin/orders/${orderId}`, { status });
      fetchOrders();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">주문 관리</h1>

      <div className="space-y-4">
        {orders.map((order, i) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-border/40 bg-card p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-muted-foreground">#{order.id.slice(-8)}</p>
                <p className="text-sm font-medium text-foreground">{order.user.name} ({order.user.email})</p>
                <p className="text-xs text-muted-foreground mt-1">{order.address} · {order.phone}</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border-0 cursor-pointer ${STATUS_COLORS[order.status] || "bg-accent"}`}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
                <p className="text-lg font-bold tabular-nums text-foreground">{formatKRW(order.totalAmount)}</p>
              </div>
            </div>

            <div className="border-t border-border/40 pt-3 space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <div className="h-8 w-7 overflow-hidden rounded bg-muted/30 flex-shrink-0">
                    {item.product.images[0] && <img src={item.product.images[0]} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <span className="text-foreground">{item.product.name}</span>
                  <span className="text-muted-foreground">
                    {[item.color, item.size, `${item.quantity}개`].filter(Boolean).join(" / ")}
                  </span>
                  <span className="ml-auto tabular-nums">{formatKRW(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <p className="mt-2 text-right text-xs text-muted-foreground">
              {new Date(order.createdAt).toLocaleString("ko-KR")}
            </p>
          </motion.div>
        ))}

        {orders.length === 0 && (
          <div className="py-12 text-center">
            <ShoppingCart className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">주문이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
