import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useCartStore } from "@/store/cart-store";

export default function CheckoutSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    // When payment succeeds, we clear the cart
    clearCart();
  }, [clearCart]);

  const orderId = searchParams.get("orderId");

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500 mb-6" />
        <h1 className="text-2xl font-bold text-foreground">결제가 완료되었습니다!</h1>
        <p className="mt-2 text-sm text-foreground/70">
          주문 번호: <span className="font-semibold text-foreground">{orderId}</span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          결제해주셔서 감사합니다. 빠른 시일 내에 배송해 드리겠습니다.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => navigate("/shop")}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-medium text-foreground transition-all hover:bg-accent/80"
          >
            쇼핑 계속하기
          </button>
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90"
          >
            홈으로 돌아가기
          </button>
        </div>
      </motion.div>
    </div>
  );
}
