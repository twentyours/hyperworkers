import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { XCircle } from "lucide-react";

export default function CheckoutFailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const errorMsg = searchParams.get("error") || "결제 중 오류가 발생했습니다.";

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
        <XCircle className="mx-auto h-16 w-16 text-destructive mb-6" />
        <h1 className="text-2xl font-bold text-foreground">결제가 실패했습니다</h1>
        <p className="mt-2 text-sm text-muted-foreground p-3 bg-destructive/10 rounded-lg inline-block">
          {errorMsg}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => navigate("/cart")}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90"
          >
            장바구니로 돌아가기
          </button>
        </div>
      </motion.div>
    </div>
  );
}
