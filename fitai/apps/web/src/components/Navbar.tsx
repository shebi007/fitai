import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ProductLogo from "./ProductLogo";
import { useAuthStore } from "../store/authStore";

const NAV_LINKS = [
  { path: "/dashboard", label: "Dashboard", icon: "⊞" },
  { path: "/workouts", label: "Workouts", icon: "💪" },
  { path: "/diet", label: "Diet", icon: "🥗" },
  { path: "/progress", label: "Progress", icon: "📈" },
  { path: "/profile", label: "Profile", icon: "👤" },
];

const Navbar = (): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-30 border-b border-dash-border bg-dash-bg/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <ProductLogo variant="dark" imageClassName="h-8 w-8 shrink-0" />

          {/* Desktop nav links */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-neon/10 text-neon"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="text-base leading-none">{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <div className="hidden flex-col items-end sm:flex">
            <span className="text-sm font-semibold text-white">{user?.name ?? "Athlete"}</span>
            <span className="text-xs text-dash-muted">{user?.planType ?? "FREE"} Plan</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-dash-border px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-neon/50 hover:text-neon"
          >
            Log Out
          </button>
          {/* Mobile menu toggle */}
          <button
            type="button"
            className="rounded-lg border border-dash-border p-2 text-slate-400 md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-dash-border bg-dash-surface md:hidden">
          <div className="flex flex-col gap-1 px-4 py-3">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-neon/10 text-neon"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span>{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
