import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingCart, HelpCircle, ArrowLeft } from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/products", label: "상품 관리", icon: Package },
  { href: "/admin/orders", label: "주문 관리", icon: ShoppingCart },
  { href: "/admin/faq", label: "FAQ 관리", icon: HelpCircle },
];

export function AdminLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-border/40 bg-background p-6 lg:flex">
        <Link to="/" className="flex items-center gap-1.5 text-lg font-bold tracking-[0.15em] text-foreground mb-2">
          <span className="text-gradient-gold">✦</span>
          Sparkling
        </Link>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-8">Admin Dashboard</p>

        <nav className="flex flex-col gap-1 flex-1">
          {ADMIN_NAV.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          쇼핑몰로 돌아가기
        </Link>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-border/40 bg-background/80 px-4 backdrop-blur-xl lg:hidden">
          <Link to="/" className="text-sm font-bold tracking-[0.1em] text-foreground">
            <span className="text-gradient-gold">✦</span> Sparkling Admin
          </Link>
          <nav className="ml-auto flex gap-2">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                    isActive ? "bg-foreground text-background" : "text-muted-foreground hover:bg-accent"
                  }`}
                  aria-label={item.label}
                >
                  <Icon className="h-4 w-4" />
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
