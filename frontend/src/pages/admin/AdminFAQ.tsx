import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Pencil, Trash2, MessageCircleQuestion, Eye, EyeOff } from "lucide-react";
import { api } from "@/lib/api";

interface FAQ {
  id: string;
  question: string;
  answer: string | null;
  isPublic: boolean;
  createdAt: string;
  user: { id: string; name: string; email: string } | null;
}

export default function AdminFAQ() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");

  const fetchFaqs = () => {
    api.get<{ faqs: FAQ[] }>("/admin/faq")
      .then((data) => setFaqs(data.faqs))
      .catch(() => {});
  };

  useEffect(() => { fetchFaqs(); }, []);

  const handleAnswer = async (id: string) => {
    try {
      await api.put(`/admin/faq/${id}`, { answer, isPublic: true });
      setEditingId(null);
      setAnswer("");
      fetchFaqs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const togglePublic = async (id: string, isPublic: boolean) => {
    try {
      await api.put(`/admin/faq/${id}`, { isPublic: !isPublic });
      fetchFaqs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;
    try {
      await api.delete(`/admin/faq/${id}`);
      fetchFaqs();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">FAQ 관리</h1>

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <motion.div
            key={faq.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="rounded-xl border border-border/40 bg-card p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <MessageCircleQuestion className="h-4 w-4 text-amber-500 flex-shrink-0" />
                  <p className="text-sm font-medium text-foreground">{faq.question}</p>
                </div>
                {faq.user && (
                  <p className="mt-1 text-xs text-muted-foreground ml-6">
                    — {faq.user.name} ({faq.user.email})
                  </p>
                )}
                {faq.answer && editingId !== faq.id && (
                  <p className="mt-2 ml-6 text-sm text-muted-foreground bg-accent/50 rounded-lg p-3">
                    {faq.answer}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => togglePublic(faq.id, faq.isPublic)}
                  className={`rounded-md p-1.5 transition-colors ${faq.isPublic ? "text-emerald-600 hover:bg-emerald-50" : "text-muted-foreground hover:bg-accent"}`}
                  title={faq.isPublic ? "공개 중" : "비공개"}
                >
                  {faq.isPublic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => { setEditingId(faq.id); setAnswer(faq.answer || ""); }}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(faq.id)}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {editingId === faq.id && (
              <div className="mt-3 ml-6 space-y-2">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
                  placeholder="답변을 입력하세요..."
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAnswer(faq.id)}
                    className="rounded-lg bg-foreground px-4 py-1.5 text-xs font-medium text-background hover:bg-foreground/90"
                  >
                    답변 저장
                  </button>
                  <button
                    onClick={() => { setEditingId(null); setAnswer(""); }}
                    className="rounded-lg bg-accent px-4 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    취소
                  </button>
                </div>
              </div>
            )}

            <p className="mt-2 text-right text-[11px] text-muted-foreground">
              {new Date(faq.createdAt).toLocaleDateString("ko-KR")}
            </p>
          </motion.div>
        ))}

        {faqs.length === 0 && (
          <div className="py-12 text-center">
            <MessageCircleQuestion className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">등록된 질문이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
