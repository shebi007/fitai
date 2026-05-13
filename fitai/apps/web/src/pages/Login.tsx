import { FormEvent, useRef, useState } from "react";
import logoUrl from "../assets/logo-icon.png";
import { Link, useNavigate } from "react-router-dom";
import api, { ApiResponse } from "../api/axios";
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
  const emailRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!payload.email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (payload.password.length < 1) {
      setError("Please enter your password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await api.post<ApiResponse<LoginData>>("/api/auth/login", payload);
      login(response.data.data.user, response.data.data.token);
      showSuccessNotification("Login Successful", "Welcome back to FitAI.");
      navigate("/dashboard");
    } catch (err) {
      const parsed = parseApiError(err);
      setError(parsed.description);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-bg flex min-h-screen flex-col">
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-5 py-4 md:px-8"
      >
        <div className="onboarding-step w-[70vw] max-w-[500px]">1122
          <div className="mb-5 flex flex-col items-center gap-3 justify-center">
            <img
              src={logoUrl}
              alt="FitAI"
              className="h-[110px] w-[110px] rounded-xl object-contain shadow-lg shadow-black/40"
            />
            <span
        className={`text-3xl font-bold text-white`}>
        FitAI
      </span>
          </div>
          <h1 className="mb-2 text-center text-2xl font-bold text-white md:text-3xl">
            Welcome back
          </h1>
          <p className="mb-7 text-center text-sm text-white/40">
            Sign in to continue your fitness journey.
          </p>

          <div className="space-y-3">
            <div>
              <input
                ref={emailRef}
                type="email"
                className="onboarding-input text-base"
                placeholder="Email address"
                value={payload.email}
                onChange={(e) => setPayload((p) => ({ ...p, email: e.target.value }))}
                autoComplete="email"
                required
              />
            </div>
            <div>
              <input
                type="password"
                className="onboarding-input text-base"
                placeholder="Password"
                value={payload.password}
                onChange={(e) => setPayload((p) => ({ ...p, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {error ? (
            <p className="mt-4 text-center text-sm font-medium text-rose-400">{error}</p>
          ) : null}
        </div>

        {/* ── SUBMIT BUTTON ─────────────────────────── */}
        <div className="w-[70vw] max-w-[500px] space-y-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-sky-400 py-3.5 text-sm font-bold text-dash-bg transition hover:bg-sky-300 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign In →"}
          </button>

          <p className="text-center text-base text-white/30">
            Don't have an account?{" "}
            <Link to="/register" className="text-sky-400 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Login;
