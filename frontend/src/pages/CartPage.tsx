import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import { useCartStore } from "@/store/cart-store";

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/20 mb-6" />
        <h1 className="text-2xl font-bold text-foreground">장바구니가 비어있습니다</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sparkling의 프리미엄 맨투맨을 둘러보세요.</p>
        <Link
          to="/shop"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90"
        >
          쇼핑하기
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground mb-8">
        <ShoppingBag className="h-6 w-6" />
        장바구니
        <span className="text-sm font-normal text-muted-foreground">({totalItems()})</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item, index) => (
            <motion.div
              key={`${item.productId}-${item.size}-${item.color}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex gap-4 rounded-xl border border-border/40 bg-card p-4"
            >
              <Link to={`/shop/${item.productId}`} className="flex-shrink-0">
                <div className="h-24 w-20 overflow-hidden rounded-lg bg-muted/30">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <h3 className="text-sm font-medium text-foreground">{item.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {[item.color, item.size].filter(Boolean).join(" / ")}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1, item.size, item.color)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-xs"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1, item.size, item.color)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-xs"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold tabular-nums">{formatKRW(item.price * item.quantity)}</p>
                    <button
                      onClick={() => removeItem(item.productId, item.size, item.color)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary */}
        <div className="rounded-xl border border-border/40 bg-card p-6 h-fit sticky top-24">
          <h2 className="text-sm font-bold tracking-[0.1em] text-foreground">주문 요약</h2>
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
          <Link
            to="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 py-3.5 text-sm font-semibold text-neutral-900 transition-all hover:shadow-lg hover:shadow-amber-400/20"
          >
            주문하기
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
