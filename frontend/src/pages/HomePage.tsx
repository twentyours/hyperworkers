import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  tag?: string | null;
}

const HERO_SLIDES = [
  {
    id: "signature",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1920&q=80",
    subtitle: "SPARKLING SIGNATURE",
    title: "당신이 빛나는 순간,",
    titleAccent: "Sparkling",
    description: "프리미엄 원단과 완벽한 핏.\n하루를 빛나게 만드는 맨투맨.",
    cta: { label: "지금 구매하기", href: "/shop" },
  },
  {
    id: "oversized",
    image: "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=1920&q=80",
    subtitle: "OVERSIZED COLLECTION",
    title: "넉넉함 속의",
    titleAccent: "세련됨",
    description: "오버핏 실루엣으로 완성하는 릴랙스 무드.\n어디서든 돋보이는 당신.",
    cta: { label: "오버핏 보기", href: "/shop?category=oversized" },
  },
  {
    id: "premium",
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=1920&q=80",
    subtitle: "PREMIUM BRUSHED",
    title: "따뜻함의",
    titleAccent: "격이 다른",
    description: "극세사 기모 안감으로 최상의 보온.\n프리미엄 맨투맨의 새로운 기준.",
    cta: { label: "기모 컬렉션", href: "/shop?category=brushed" },
  },
];

const SLIDE_DURATION = 6000;

function formatKRW(price: number): string {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((p) => (p + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [nextSlide]);

  useEffect(() => {
    api.get<{ products: Product[] }>("/products")
      .then((data) => setProducts(data.products))
      .catch(() => {});
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <>
      {/* ─── Hero Section ─── */}
      <section className="relative h-[85vh] min-h-[600px] overflow-hidden bg-neutral-950">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute inset-0"
          >
            <img
              src={slide.image}
              alt={slide.subtitle}
              className="h-full w-full object-cover brightness-[0.5]"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-transparent" />

        <div className="relative z-10 flex h-full items-end pb-20 lg:items-center lg:pb-0">
          <div className="mx-auto w-full max-w-7xl px-4 lg:px-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id + "-content"}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 }}
                className="max-w-xl"
              >
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="flex items-center gap-2 text-xs font-medium tracking-[0.3em] text-amber-300/80"
                >
                  <Sparkles className="h-3 w-3" />
                  {slide.subtitle}
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="mt-4 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
                >
                  {slide.title}{" "}
                  <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent">
                    {slide.titleAccent}
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                  className="mt-4 whitespace-pre-line text-sm leading-relaxed text-white/70 sm:text-base"
                >
                  {slide.description}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9, duration: 0.6 }}
                  className="mt-8 flex items-center gap-3"
                >
                  <Link
                    to={slide.cta.href}
                    className="group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-3 text-sm font-semibold text-neutral-900 transition-all hover:shadow-lg hover:shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {slide.cta.label}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation arrows */}
        <div className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 lg:flex lg:right-8">
          <button onClick={prevSlide} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/60 backdrop-blur-sm transition-all hover:border-white/40 hover:text-white" aria-label="이전">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={nextSlide} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/60 backdrop-blur-sm transition-all hover:border-white/40 hover:text-white" aria-label="다음">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Indicators */}
        <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2 lg:bottom-10 lg:left-auto lg:right-8 lg:translate-x-0">
          {HERO_SLIDES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlide(i)}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === currentSlide ? "w-8 bg-amber-400" : "w-3 bg-white/30 hover:bg-white/50"
              }`}
              aria-label={`슬라이드 ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ─── Product Grid ─── */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-8 flex items-end justify-between"
        >
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium tracking-[0.2em] text-amber-500">
              <Sparkles className="h-3 w-3" />
              CURATION
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Sparkling 추천 맨투맨</h2>
          </div>
          <Link
            to="/shop"
            className="group flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            전체 보기
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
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
                  <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5" />
                </motion.div>
                <div className="space-y-1 px-0.5">
                  <h3 className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground/70">
                    {product.name}
                  </h3>
                  <p className="text-sm font-semibold tabular-nums text-foreground">
                    {formatKRW(product.price)}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="mx-auto max-w-7xl px-4 py-8 pb-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 p-8 sm:p-12 lg:p-16 relative"
        >
          {/* Subtle sparkle decorations */}
          <div className="absolute top-6 right-8 text-amber-400/20 animate-sparkle">✦</div>
          <div className="absolute bottom-8 left-12 text-amber-400/15 animate-sparkle" style={{ animationDelay: "0.5s" }}>✦</div>
          <div className="absolute top-1/3 right-1/4 text-amber-400/10 animate-sparkle" style={{ animationDelay: "1s" }}>✦</div>

          <div className="mx-auto max-w-xl text-center relative z-10">
            <p className="text-xs font-medium tracking-[0.3em] text-amber-400/70">
              SPARKLING MEMBERSHIP
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              첫 구매 <span className="text-gradient-gold">15% 할인</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              지금 회원가입하고 첫 구매 할인 혜택과 함께
              <br />
              Sparkling의 프리미엄 맨투맨을 만나보세요.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-3 text-sm font-semibold text-neutral-900 transition-all hover:shadow-lg hover:shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98]"
            >
              회원가입
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </section>
    </>
  );
}
