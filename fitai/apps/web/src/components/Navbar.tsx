import { useNavigate } from "react-router-dom";
import ProductLogo from "./ProductLogo";
import { useAuthStore } from "../store/authStore";

const Navbar = (): JSX.Element => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-30 border-b border-dash-border bg-dash-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <ProductLogo variant="dark" imageClassName="h-8 w-8 shrink-0" />

        <div className="flex items-center gap-4">
          <div className="hidden flex-col items-end sm:flex">
            <span className="text-sm font-semibold text-white">{user?.name ?? "Athlete"}</span>
            <span className="text-xs text-dash-muted">{user?.email ?? ""}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-dash-border px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-neon/50 hover:text-neon"
          >
            Log Out
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
