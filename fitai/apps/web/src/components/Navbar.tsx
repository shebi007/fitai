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
    <header className="mb-8 rounded-xl bg-white px-5 py-4 shadow">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <div>
          <ProductLogo className="mb-1" />
          <p className="text-sm text-slate-500">{user?.email ?? "fitness@fitai.app"}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Log Out
        </button>
      </div>
    </header>
  );
};

export default Navbar;
