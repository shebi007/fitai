import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { ApiResponse } from "../api/axios";
import NotificationBanner from "../components/NotificationBanner";
import ProductLogo from "../components/ProductLogo";
import { useAuthStore, User } from "../store/authStore";
import { parseApiError } from "../utils/apiError";
import { showSuccessNotification } from "../utils/notify";

interface LoginPayload {
  email: string;
  password: string;
}

interface LoginData {
  token: string;
  user: User;
}

const Login = (): JSX.Element => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [payload, setPayload] = useState<LoginPayload>({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("Enter your credentials to continue your fitness journey.");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api.post<ApiResponse<LoginData>>("/api/auth/login", payload);
      login(response.data.data.user, response.data.data.token);
      showSuccessNotification("Login Successful", "Welcome back to FitAI.");
      navigate("/dashboard");
    } catch (error) {
      const parsed = parseApiError(error);
      setError(parsed.description);
      setInfoMessage("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fitness-bg flex min-h-screen items-center justify-center p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <div className="fitness-hero hidden p-10 text-white md:block">
          <h2 className="text-3xl font-bold">Train Smarter with FitAI</h2>
          <p className="mt-4 text-sm text-blue-100">
            AI-powered workout and nutrition guidance tailored to your goals.
          </p>
        </div>
        <div className="p-8">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <ProductLogo markOnly imageClassName="h-10 w-10 shrink-0" />
            <h1 className="text-3xl font-bold text-primary">FitAI Login</h1>
          </div>
          <p className="mb-6 text-sm text-slate-500">Welcome back to your transformation.</p>
          {infoMessage ? <NotificationBanner type="info" message={infoMessage} /> : null}
          {error ? (
            <div className="mt-3">
              <NotificationBanner type="error" message={error} />
            </div>
          ) : null}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pt-4">
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-accent"
                value={payload.email}
                onChange={(e) => setPayload((prev) => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-accent"
                value={payload.password}
                onChange={(e) => setPayload((prev) => ({ ...prev, password: e.target.value }))}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-600">
            No account?{" "}
            <Link to="/register" className="font-semibold text-accent">
              Register now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
