import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DollarSign, Package, ShoppingCart, Users, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";

interface Stats {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: Array<{
    id: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
  }>;
}

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "대기",
  PAID: "결제 완료",
  SHIPPING: "배송 중",
  DELIVERED: "배송 완료",
  CANCELLED: "취소",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get<{ stats: Stats }>("/admin/stats")
      .then((data) => setStats(data.stats))
      .catch(() => {});
  }, []);

  const cards = stats
    ? [
        { label: "총 매출", value: formatKRW(stats.totalRevenue), icon: DollarSign, color: "text-emerald-600 bg-emerald-100" },
        { label: "총 주문", value: `${stats.totalOrders}건`, icon: ShoppingCart, color: "text-blue-600 bg-blue-100" },
        { label: "상품 수", value: `${stats.totalProducts}개`, icon: Package, color: "text-amber-600 bg-amber-100" },
        { label: "회원 수", value: `${stats.totalUsers}명`, icon: Users, color: "text-purple-600 bg-purple-100" },
      ]
    : [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">대시보드</h1>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-border/40 bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Recent orders */}
      {stats && stats.recentOrders.length > 0 && (
        <div className="mt-8 rounded-xl border border-border/40 bg-card">
          <div className="flex items-center gap-2 border-b border-border/40 px-6 py-4">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-bold text-foreground">최근 주문</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/40 text-left">
                  <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">주문자</th>
                  <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">금액</th>
                  <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">상태</th>
                  <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">날짜</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border/20 last:border-0">
                    <td className="px-6 py-3">
                      <p className="font-medium text-foreground">{order.user.name}</p>
                      <p className="text-xs text-muted-foreground">{order.user.email}</p>
                    </td>
                    <td className="px-6 py-3 tabular-nums font-medium">{formatKRW(order.totalAmount)}</td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium">
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("ko-KR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
