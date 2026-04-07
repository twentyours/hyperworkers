import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, SendHorizontal, Sparkles, MessageCircleQuestion } from "lucide-react";
import { api } from "@/lib/api";

interface FAQ {
  id: string;
  question: string;
  answer: string | null;
  createdAt: string;
}

export default function FAQPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.get<{ faqs: FAQ[] }>("/faq")
      .then((data) => setFaqs(data.faqs))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || submitting) return;

    setSubmitting(true);
    try {
      await api.post("/faq", { question: question.trim() });
      setQuestion("");
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch {
      alert("질문 등록에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 lg:px-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12 text-center"
      >
        <p className="flex items-center justify-center gap-1.5 text-xs font-medium tracking-[0.2em] text-amber-500">
          <Sparkles className="h-3 w-3" />
          SUPPORT
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">자주 묻는 질문</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sparkling에 대해 궁금한 점을 확인해보세요.
        </p>
      </motion.div>

      {/* FAQ Accordion */}
      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <motion.div
            key={faq.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            className="overflow-hidden rounded-xl border border-border/40 bg-card"
          >
            <button
              onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
              className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-accent/50"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-foreground">
                <MessageCircleQuestion className="h-4 w-4 text-amber-500 flex-shrink-0" />
                {faq.question}
              </span>
              <ChevronDown
                className={`h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-300 ${
                  openId === faq.id ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {openId === faq.id && faq.answer && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border/40 bg-accent/30 px-6 py-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {faqs.length === 0 && (
        <div className="py-12 text-center">
          <MessageCircleQuestion className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground">등록된 FAQ가 없습니다.</p>
        </div>
      )}

      {/* Question form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mt-16 rounded-2xl border border-border/40 bg-card p-8"
      >
        <h2 className="text-lg font-bold text-foreground">질문하기</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          찾으시는 답변이 없으신가요? 직접 질문을 남겨주세요.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="궁금한 점을 입력하세요..."
            className="flex-1 rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-gold/50 transition-shadow"
            minLength={5}
            required
          />
          <button
            type="submit"
            disabled={submitting || question.trim().length < 5}
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-all hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SendHorizontal className="h-4 w-4" />
            {submitting ? "전송 중..." : "등록"}
          </button>
        </form>

        {submitted && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-sm font-medium text-emerald-600"
          >
            ✓ 질문이 등록되었습니다. 답변은 관리자 확인 후 게시됩니다.
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}
