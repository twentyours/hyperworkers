import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { api } from "@/lib/api";

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCartStore();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setError("");
    setLoading(true);

    try {
      const { order } = await api.post<{ order: any }>("/orders", {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        address,
        phone,
      });

      const clientId = import.meta.env.VITE_NICEPAY_CLIENT_ID || "S2_af4543a0be4d49a98122e01ec2059a56";
      // Assuming Vite proxy redirects /api to backend, or we provide absolute URL. 
      // For cross-origin PG redirect, the absolute backend URL is required.
      const returnUrl = "http://localhost:4000/api/orders/payment/callback";

      const goodsName = items.length > 1 
        ? `${items[0].name} 외 ${items.length - 1}건` 
        : items[0].name;

      if ((window as any).AUTHNICE) {
        (window as any).AUTHNICE.requestPay({
          clientId: clientId,
          method: "card",
          orderId: order.id,
          amount: order.totalAmount,
          goodsName: goodsName,
          returnUrl: returnUrl,
          fnError: function (result: any) {
            setError(result.errorMsg || "결제 창 호출 중 오류가 발생했습니다.");
            setLoading(false);
          }
        });
      } else {
        throw new Error("결제 모듈을 불러오지 못했습니다.");
      }
    } catch (err: any) {
      setError(err.message || "주문 생성에 실패했습니다.");
      setLoading(false);
    }
  };



  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground mb-8">
        <Sparkles className="h-5 w-5 text-amber-500" />
        주문/결제
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-border/40 bg-card p-6">
            <h2 className="text-sm font-bold tracking-[0.1em] text-foreground mb-4">배송 정보</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-foreground">배송 주소</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                  placeholder="서울특별시 강남구..."
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground">연락처</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                  placeholder="010-1234-5678"
                  required
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border/40 bg-card p-6">
            <h2 className="text-sm font-bold tracking-[0.1em] text-foreground mb-4">주문 상품</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-3 text-sm">
                  <div className="h-12 w-10 overflow-hidden rounded-md bg-muted/30 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[item.color, item.size, `${item.quantity}개`].filter(Boolean).join(" / ")}
                    </p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatKRW(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 py-4 text-sm font-semibold text-neutral-900 transition-all hover:shadow-lg hover:shadow-amber-400/20 disabled:opacity-50"
          >
            {loading ? "주문 처리 중..." : `${formatKRW(totalPrice())} 결제하기`}
          </button>
        </form>

        {/* Summary sidebar */}
        <div className="rounded-xl border border-border/40 bg-card p-6 h-fit sticky top-24">
          <h2 className="text-sm font-bold tracking-[0.1em] text-foreground">결제 요약</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>상품 합계</span>
              <span className="tabular-nums">{formatKRW(totalPrice())}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>배송비</span>
              <span className="text-emerald-600 font-medium">무료</span>
            </div>
          </div>
          <div className="mt-4 border-t border-border/40 pt-4 flex justify-between text-lg font-bold">
            <span>총 결제 금액</span>
            <span className="tabular-nums text-amber-600">{formatKRW(totalPrice())}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
