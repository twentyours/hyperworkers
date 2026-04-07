import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  tag?: string | null;
  category?: string | null;
  sizes: string[];
  colors: string[];
}

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

const CATEGORIES = [
  { value: "", label: "전체" },
  { value: "oversized", label: "오버핏" },
  { value: "brushed", label: "기모" },
  { value: "crop", label: "크롭" },
  { value: "lettering", label: "레터링" },
  { value: "daily", label: "데일리" },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const activeCategory = searchParams.get("category") || "";
  const activeTag = searchParams.get("tag") || "";

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    if (activeTag) params.set("tag", activeTag);

    api.get<{ products: Product[] }>(`/products?${params.toString()}`)
      .then((data) => setProducts(data.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [activeCategory, activeTag]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <p className="flex items-center gap-1.5 text-xs font-medium tracking-[0.2em] text-amber-500">
          <Sparkles className="h-3 w-3" />
          SHOP
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">
          {activeTag ? `${activeTag} 컬렉션` : activeCategory ? CATEGORIES.find(c => c.value === activeCategory)?.label || "전체" : "전체 상품"}
        </h1>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => {
              const params: Record<string, string> = {};
              if (cat.value) params.category = cat.value;
              if (activeTag) params.tag = activeTag;
              setSearchParams(params);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
              activeCategory === cat.value
                ? "bg-foreground text-background"
                : "bg-accent text-muted-foreground hover:bg-accent/80 hover:text-foreground"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div style={{ aspectRatio: "3/4" }} className="animate-pulse rounded-xl bg-muted" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Sparkles className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <p className="text-lg font-medium text-muted-foreground">상품이 없습니다</p>
          <p className="text-sm text-muted-foreground/70 mt-1">곧 새로운 상품이 업데이트됩니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Link to={`/shop/${product.id}`} className="group block space-y-3">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.3 }}
                  className="relative overflow-hidden rounded-xl"
                >
                  <div style={{ aspectRatio: "3/4" }} className="relative overflow-hidden bg-muted/30 rounded-xl">
                    <img
                      src={product.images[0] || "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80"}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  {product.tag && (
                    <span className="absolute left-3 top-3 rounded-md bg-foreground/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-background">
                      {product.tag}
                    </span>
                  )}
                </motion.div>
                <div className="space-y-1 px-0.5">
                  <h3 className="text-sm font-medium text-foreground">{product.name}</h3>
                  <p className="text-sm font-semibold tabular-nums text-foreground">{formatKRW(product.price)}</p>
                  {product.colors.length > 0 && (
                    <p className="text-[11px] text-muted-foreground">{product.colors.join(" / ")}</p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
