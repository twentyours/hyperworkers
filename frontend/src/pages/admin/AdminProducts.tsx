import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, X, Package } from "lucide-react";
import { api } from "@/lib/api";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  tag: string | null;
  category: string | null;
  isActive: boolean;
  _count?: { orderItems: number };
}

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", description: "", price: 0, images: "", sizes: "", colors: "",
    stock: 0, tag: "", category: "", fabricInfo: "", fitGuide: "",
  });

  const fetchProducts = () => {
    api.get<{ products: Product[] }>("/admin/products")
      .then((data) => setProducts(data.products))
      .catch(() => {});
  };

  useEffect(() => { fetchProducts(); }, []);

  const resetForm = () => {
    setForm({ name: "", description: "", price: 0, images: "", sizes: "", colors: "", stock: 0, tag: "", category: "", fabricInfo: "", fitGuide: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const startEdit = (p: Product) => {
    setForm({
      name: p.name, description: p.description, price: p.price,
      images: p.images.join(", "), sizes: p.sizes.join(", "), colors: p.colors.join(", "),
      stock: p.stock, tag: p.tag || "", category: p.category || "",
      fabricInfo: "", fitGuide: "",
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      images: form.images.split(",").map(s => s.trim()).filter(Boolean),
      sizes: form.sizes.split(",").map(s => s.trim()).filter(Boolean),
      colors: form.colors.split(",").map(s => s.trim()).filter(Boolean),
      stock: Number(form.stock),
      tag: form.tag || null,
      category: form.category || null,
      fabricInfo: form.fabricInfo || null,
      fitGuide: form.fitGuide || null,
    };

    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, data);
      } else {
        await api.post("/admin/products", data);
      }
      resetForm();
      fetchProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;
    try {
      await api.delete(`/admin/products/${id}`);
      fetchProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">상품 관리</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:bg-foreground/90"
        >
          <Plus className="h-4 w-4" />
          상품 추가
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-xl border border-border/40 bg-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold">{editingId ? "상품 수정" : "새 상품 등록"}</h2>
            <button onClick={resetForm} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold">상품명</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold">설명</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">가격 (KRW)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} required
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">재고</label>
              <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: +e.target.value })}
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">이미지 URL (쉼표 구분)</label>
              <input value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">사이즈 (쉼표 구분)</label>
              <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL"
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">컬러 (쉼표 구분)</label>
              <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="블랙, 차콜"
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">태그</label>
              <input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} placeholder="NEW, BEST"
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div>
              <label className="text-xs font-semibold">카테고리</label>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="oversized, brushed"
                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="w-full rounded-lg bg-foreground py-2.5 text-sm font-medium text-background hover:bg-foreground/90">
                {editingId ? "수정 저장" : "상품 등록"}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Product list */}
      <div className="rounded-xl border border-border/40 bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40 text-left">
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">상품</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">가격</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">재고</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">태그</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">주문</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">작업</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-border/20 last:border-0">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-8 overflow-hidden rounded-md bg-muted/30 flex-shrink-0">
                        {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                      </div>
                      <span className="font-medium text-foreground">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 tabular-nums">{formatKRW(p.price)}</td>
                  <td className="px-6 py-3 tabular-nums">{p.stock}</td>
                  <td className="px-6 py-3">
                    {p.tag && <span className="rounded-full bg-accent px-2 py-0.5 text-xs">{p.tag}</span>}
                  </td>
                  <td className="px-6 py-3 tabular-nums text-muted-foreground">{p._count?.orderItems || 0}</td>
                  <td className="px-6 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => startEdit(p)} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && (
          <div className="py-12 text-center">
            <Package className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">등록된 상품이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
