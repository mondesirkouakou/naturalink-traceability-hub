import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Sprout, Package, Radio, BarChart3, Settings,
  LogOut, Bell, ChevronRight, Users, Menu,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// Navigation commune à tous les rôles connectés
const NAV_COMMON = [
  { to: "/producers",  label: "Producteurs", icon: Sprout },
  { to: "/products",   label: "Produits",    icon: Package },
  { to: "/nfc",        label: "Liens NFC",   icon: Radio },
] as const;

// Uniquement Super Admin
const NAV_ADMIN_ONLY = [
  { to: "/dashboard",label: "Dashboard",    icon: LayoutDashboard },
  { to: "/stats",    label: "Statistiques", icon: BarChart3 },
  { to: "/users",    label: "Utilisateurs", icon: Users },
  { to: "/settings", label: "Paramètres",   icon: Settings },
] as const;

// Collecteur
const NAV_COLLECTEUR_ONLY = [
  { to: "/settings", label: "Paramètres", icon: Settings },
] as const;

const labels: Record<string, string> = {
  dashboard: "Dashboard", producers: "Producteurs", products: "Produits",
  nfc: "Liens NFC", stats: "Statistiques", settings: "Paramètres",
  new: "Nouveau", steps: "Étapes", preview: "Prévisualisation",
};

function Breadcrumbs() {
  const { pathname } = useLocation();
  const parts = pathname.split("/").filter(Boolean);
  if (!parts.length) return null;
  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link to="/dashboard" className="hover:text-foreground">Naturalink</Link>
      {parts.map((seg, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight size={14} />
          <span className={cn(i === parts.length - 1 && "text-foreground font-medium")}>
            {labels[seg] ?? (seg.length > 12 ? seg.slice(0, 8) + "…" : seg)}
          </span>
        </span>
      ))}
    </nav>
  );
}

function SidebarNav({
  nav, pathname, onNavigate, logout,
}: {
  nav: readonly { to: string; label: string; icon: React.ComponentType<{ size?: number }> }[];
  pathname: string;
  onNavigate: () => void;
  logout: () => void;
}) {
  const navigate = useNavigate();
  return (
    <>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {nav.map((item) => {
          const active = pathname === item.to || pathname.startsWith(item.to + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-sidebar-border space-y-2">
        <button
          onClick={() => { logout(); navigate({ to: "/login" }); onNavigate(); }}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-sidebar-foreground/85 hover:bg-red-500/10 hover:text-red-500 transition-colors"
        >
          <LogOut size={18} />
          Se déconnecter
        </button>
        <div className="px-3 pt-2 text-[11px] text-sidebar-foreground/60">
          Naturalink © 2026
        </div>
      </div>
    </>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user?.role === "Super Admin";
  const nav = [
    ...NAV_COMMON,
    ...(isAdmin ? NAV_ADMIN_ONLY : NAV_COLLECTEUR_ONLY),
  ];

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-sidebar-border">
          <Logo size="md" />
          <p className="mt-1.5 text-[11px] uppercase tracking-wider text-sidebar-foreground/60">
            Traçabilité NFC
          </p>
        </div>
        <SidebarNav nav={nav} pathname={pathname} onNavigate={() => {}} logout={logout} />
      </aside>

      {/* Sidebar mobile (Sheet) */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-72 p-0 bg-sidebar text-sidebar-foreground flex flex-col">
          <SheetHeader className="px-5 py-5 border-b border-sidebar-border">
            <SheetTitle className="text-left">
              <Logo size="md" />
              <p className="mt-1.5 text-[11px] uppercase tracking-wider text-sidebar-foreground/60">
                Traçabilité NFC
              </p>
            </SheetTitle>
          </SheetHeader>
          <SidebarNav nav={nav} pathname={pathname} onNavigate={() => setMobileMenuOpen(false)} logout={logout} />
        </SheetContent>
      </Sheet>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-card/90 backdrop-blur border-b flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={22} />
            </Button>
            <Logo size="sm" />
          </div>
          <div className="hidden md:block"><Breadcrumbs /></div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative">
              <Bell size={18} />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-accent" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 hover:bg-muted rounded-lg pl-1 pr-2.5 py-1 transition">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback>{user?.name?.[0] ?? "U"}</AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left leading-tight">
                    <div className="text-sm font-medium">{user?.name}</div>
                    <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 border-secondary/40 text-secondary">
                      {user?.role}
                    </Badge>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-medium">{user?.name}</div>
                  <div className="text-xs text-muted-foreground font-normal">{user?.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
                  <Settings size={14} className="mr-2" /> Paramètres
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => { logout(); navigate({ to: "/login" }); }}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut size={14} className="mr-2" /> Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
