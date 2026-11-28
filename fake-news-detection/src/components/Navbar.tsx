import { Link, useLocation, useNavigate } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuth } from "@/hooks/useAuth";
import LanguageSwitcher from "./LanguageSwitcher";
import { ShieldCheck, MessageSquare, FileText, Image, LayoutDashboard, Menu, X, LogOut } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: "/", label: t("nav.home"), icon: ShieldCheck },
    { path: "/chat", label: t("nav.chat"), icon: MessageSquare },
    { path: "/analyze", label: t("nav.analyze"), icon: FileText },
    { path: "/image", label: t("nav.image"), icon: Image },
    { path: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-hero">
            <ShieldCheck className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold text-foreground">VerifyAI</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                isActive(item.path)
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          {user ? (
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-all hover:bg-secondary"
            >
              <LogOut className="h-4 w-4" />
              {t("nav.logout")}
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-all hover:bg-secondary"
              >
                {t("nav.login")}
              </Link>
              <Link
                to="/register"
                className="gradient-hero rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:opacity-90"
              >
                {t("nav.register")}
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden rounded-lg p-2 text-muted-foreground hover:bg-secondary"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border px-4 pb-4 md:hidden animate-fade-in">
          <div className="flex flex-col gap-1 pt-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive(item.path)
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <div className="my-2 border-t border-border" />
            <div className="flex items-center justify-between px-3">
              <LanguageSwitcher />
              {user ? (
                <button
                  onClick={() => { handleSignOut(); setMobileOpen(false); }}
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium"
                >
                  <LogOut className="h-4 w-4" />
                  {t("nav.logout")}
                </button>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium">
                    {t("nav.login")}
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="gradient-hero rounded-lg px-3 py-1.5 text-sm font-medium text-primary-foreground">
                    {t("nav.register")}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
