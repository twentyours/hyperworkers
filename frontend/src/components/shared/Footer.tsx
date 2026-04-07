import { Link } from "react-router-dom";

const FOOTER_LINKS = {
  shop: [
    { href: "/shop", label: "전체 상품" },
    { href: "/shop?tag=NEW", label: "신상품" },
    { href: "/shop?tag=BEST", label: "베스트" },
  ],
  support: [
    { href: "/faq", label: "자주 묻는 질문" },
  ],
  company: [
    { href: "#", label: "브랜드 소개" },
    { href: "#", label: "채용" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-1.5 text-lg font-bold tracking-[0.15em] text-foreground">
              <span className="text-gradient-gold">✦</span>
              Sparkling
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              미니멀리즘과 하이엔드 감성.
              <br />
              남녀 공용 프리미엄 맨투맨.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.15em] text-foreground">SHOP</h4>
            <ul className="mt-3 space-y-2">
              {FOOTER_LINKS.shop.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.15em] text-foreground">SUPPORT</h4>
            <ul className="mt-3 space-y-2">
              {FOOTER_LINKS.support.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.15em] text-foreground">COMPANY</h4>
            <ul className="mt-3 space-y-2">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-6 md:flex-row">
          <p className="text-[11px] text-muted-foreground">
            © 2026 Sparkling. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="#" className="text-[11px] text-muted-foreground transition-colors hover:text-foreground">
              개인정보 처리방침
            </Link>
            <Link to="#" className="text-[11px] text-muted-foreground transition-colors hover:text-foreground">
              이용약관
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
