import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag, Minus, Plus, ArrowLeft, Sparkles, Ruler, Shirt, Droplets } from "lucide-react";
import { api } from "@/lib/api";
import { useCartStore } from "@/store/cart-store";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  tag?: string | null;
  category?: string | null;
  fabricInfo?: string | null;
  fitGuide?: string | null;
}

function formatKRW(price: number) {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addItem = useCartStore((s) => s.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showFloating, setShowFloating] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get<{ product: Product }>(`/products/${id}`)
      .then((data) => {
        setProduct(data.product);
        if (data.product.sizes.length > 0) setSelectedSize(data.product.sizes[0]);
        if (data.product.colors.length > 0) setSelectedColor(data.product.colors[0]);
      })
      .catch(() => navigate("/shop"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    const handleScroll = () => setShowFloating(window.scrollY > 600);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      productId: product.id,
      name: product.name,
      image: product.images[0] || "",
      price: product.price,
      quantity,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div style={{ aspectRatio: "3/4" }} className="animate-pulse rounded-2xl bg-muted" />
          <div className="space-y-4">
            <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-24 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          돌아가기
        </button>

        {/* Product section */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div style={{ aspectRatio: "3/4" }} className="overflow-hidden rounded-2xl bg-muted/30">
              <img
                src={product.images[0] || "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80"}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col"
          >
            {product.tag && (
              <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-800">
                <Sparkles className="h-3 w-3" />
                {product.tag}
              </span>
            )}

            <h1 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
              {product.name}
            </h1>

            <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
              {formatKRW(product.price)}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {/* Color selection */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <label className="text-xs font-semibold tracking-[0.1em] text-foreground">컬러</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                        selectedColor === color
                          ? "bg-foreground text-background ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          : "bg-accent text-muted-foreground hover:bg-accent/80"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size selection */}
            {product.sizes.length > 0 && (
              <div className="mt-4">
                <label className="text-xs font-semibold tracking-[0.1em] text-foreground">사이즈</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[3rem] rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                        selectedSize === size
                          ? "bg-foreground text-background ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          : "bg-accent text-muted-foreground hover:bg-accent/80"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-4">
              <label className="text-xs font-semibold tracking-[0.1em] text-foreground">수량</label>
              <div className="mt-2 flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border transition-colors hover:bg-accent"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border transition-colors hover:bg-accent"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Add to cart */}
            <button
              onClick={handleAddToCart}
              className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-semibold transition-all lg:w-auto lg:px-12 ${
                added
                  ? "bg-emerald-500 text-white"
                  : "bg-gradient-to-r from-amber-400 to-yellow-300 text-neutral-900 hover:shadow-lg hover:shadow-amber-400/20 hover:scale-[1.01] active:scale-[0.99]"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {added ? "장바구니에 담겼습니다!" : "장바구니 담기"}
            </button>

            <p className="mt-2 text-center text-[11px] text-muted-foreground lg:text-left">
              {formatKRW(product.price * quantity)} · 무료 배송
            </p>
          </motion.div>
        </div>

        {/* ─── Landing-style detail section ─── */}
        <div className="mt-16 space-y-12">
          {/* Fabric info */}
          {product.fabricInfo && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-2xl border border-border/40 bg-card p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                  <Droplets className="h-5 w-5 text-amber-700" />
                </div>
                <h3 className="text-lg font-bold text-foreground">원단 정보</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{product.fabricInfo}</p>
            </motion.div>
          )}

          {/* Fit guide */}
          {product.fitGuide && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-2xl border border-border/40 bg-card p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <Ruler className="h-5 w-5 text-blue-700" />
                </div>
                <h3 className="text-lg font-bold text-foreground">핏 가이드</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{product.fitGuide}</p>
            </motion.div>
          )}

          {/* Detail cut placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-border/40 bg-card p-8"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <Shirt className="h-5 w-5 text-purple-700" />
              </div>
              <h3 className="text-lg font-bold text-foreground">디테일 컷</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {product.images.map((img, i) => (
                <div key={i} className="overflow-hidden rounded-xl">
                  <img src={img} alt={`${product.name} 디테일 ${i + 1}`} className="w-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ─── Floating buy button ─── */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: showFloating ? 0 : 100, opacity: showFloating ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/40 bg-background/90 backdrop-blur-xl p-4"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-foreground">{product.name}</p>
            <p className="text-sm font-semibold text-amber-600">{formatKRW(product.price * quantity)}</p>
          </div>
          <button
            onClick={handleAddToCart}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-3 text-sm font-semibold text-neutral-900 transition-all hover:shadow-lg hover:shadow-amber-400/20 active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" />
            구매하기
          </button>
        </div>
      </motion.div>
    </>
  );
}
