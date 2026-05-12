import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { ApiResponse } from "../api/axios";
import NotificationBanner from "../components/NotificationBanner";
import ProductLogo from "../components/ProductLogo";
import { useAuthStore, User } from "../store/authStore";
import { parseApiError } from "../utils/apiError";
import { showSuccessNotification } from "../utils/notify";

type Goal = "LOSE_WEIGHT" | "GAIN_WEIGHT" | "BUILD_MUSCLE" | "MAINTAIN";
type ActivityLevel = "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE" | "ATHLETE";
type FitnessLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type Gender = "MALE" | "FEMALE" | "OTHER";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: Goal;
  activityLevel: ActivityLevel;
  fitnessLevel: FitnessLevel;
}

interface RegisterRequest extends RegisterPayload {
  planType: "FREE" | "PREMIUM";
}

type PlanChoice = "FREE" | "BASIC" | "ADVANCED";

interface RegisterData {
  token: string;
  user: User;
}

interface AnalysisData {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  calorieTarget: number;
  macros: { protein: number; carbs: number; fat: number; water: number };
  planSummary: string;
}

function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

const activityCards: Array<{ label: string; value: ActivityLevel; description: string }> = [
  { label: "Sedentary", value: "SEDENTARY", description: "Minimal exercise and desk lifestyle." },
  { label: "Light", value: "LIGHT", description: "Light training 1-3 days per week." },
  { label: "Moderate", value: "MODERATE", description: "Moderate workouts 3-5 days weekly." },
  { label: "Active", value: "ACTIVE", description: "High activity and intense sessions." },
  { label: "Athlete", value: "ATHLETE", description: "Professional-level activity load." },
];

const Register = (): JSX.Element => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const updateUser = useAuthStore((state) => state.updateUser);
  const [step, setStep] = useState(1);
  const [emailCheckLoading, setEmailCheckLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState(
    "Complete your details to generate your personalized fitness plan."
  );
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<PlanChoice>("FREE");
  const [validationMessages, setValidationMessages] = useState<string[]>([]);
  const [form, setForm] = useState<RegisterPayload>({
    name: "",
    email: "",
    password: "",
    age: 18,
    gender: "MALE",
    heightCm: 170,
    weightKg: 70,
    targetWeightKg: 68,
    goal: "MAINTAIN",
    activityLevel: "MODERATE",
    fitnessLevel: "BEGINNER",
  });

  const progress = useMemo(() => (step / 5) * 100, [step]);

  const handleStepNext = async (): Promise<void> => {
    setError("");
    setValidationMessages([]);
    if (step >= 5) {
      return;
    }
    if (step === 1) {
      if (!form.name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      const email = form.email.trim();
      if (!isValidEmailFormat(email)) {
        setError("Please enter a valid email address.");
        return;
      }
      if (form.password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      setEmailCheckLoading(true);
      try {
        const res = await api.post<ApiResponse<{ available: boolean }>>("/api/auth/check-email", {
          email,
        });
        if (!res.data.data.available) {
          setError("This email is already registered. Sign in or use a different email.");
          return;
        }
        setForm((prev) => ({ ...prev, email }));
        setStep(2);
      } catch (err) {
        setError(parseApiError(err).description);
      } finally {
        setEmailCheckLoading(false);
      }
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleFinalSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");
    setValidationMessages([]);
    try {
      const mappedPlan = selectedPlan === "ADVANCED" ? "PREMIUM" : "FREE";
      const payload: RegisterRequest = {
        ...form,
        planType: mappedPlan,
      };
      const registerRes = await api.post<ApiResponse<RegisterData>>("/api/auth/register", payload);
      login(registerRes.data.data.user, registerRes.data.data.token);
      updateUser({ planType: selectedPlan });
      localStorage.setItem("fitai_token", registerRes.data.data.token);

      const analysisRes = await api.post<ApiResponse<AnalysisData>>("/api/onboarding/analyze");
      localStorage.setItem("fitai_analysis", JSON.stringify(analysisRes.data.data));
      setSuccessMessage("Registration successful. Redirecting to dashboard...");
      setInfoMessage("");
      showSuccessNotification("Registration Successful", "Your fitness profile is ready.");
      setTimeout(() => navigate("/dashboard"), 350);
    } catch (error) {
      const parsed = parseApiError(error);
      setError(parsed.description);
      setValidationMessages(parsed.validationItems);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-bg flex min-h-screen w-full items-center justify-center p-4 py-8 md:p-8">
      {/* <div className="register-grid-overlay" aria-hidden />
      <div className="register-orb register-orb--1" aria-hidden />
      <div className="register-orb register-orb--2" aria-hidden />
      <div className="register-orb register-orb--3" aria-hidden /> */}
      <div className="register-card-entrance relative z-10 w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid md:grid-cols-2">
        <div className="fitness-hero register-hero-panel register-hero-image relative hidden flex-col justify-end gap-3 p-10 text-white md:flex">
          <h2 className="relative z-10 text-3xl font-bold leading-tight drop-shadow-md">
            Train with purpose
          </h2>
          <p className="relative z-10 max-w-sm text-sm leading-relaxed text-blue-100/95">
            Your profile powers tailored workouts, macros, and progress insights—all in one place.
          </p>
        </div>
        <div className="p-6 md:p-10">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <ProductLogo markOnly imageClassName="h-10 w-10 shrink-0" />
          <h1 className="text-3xl font-bold text-primary">Create your FitAI profile</h1>
        </div>
        <p className="mt-1 text-sm text-slate-500">Step {step} of 5</p>
        <div className="mt-4 h-2 w-full rounded-full bg-slate-200">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-accent to-cyan-600 transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-4 space-y-3">
          {infoMessage ? <NotificationBanner type="info" message={infoMessage} /> : null}
          {successMessage ? <NotificationBanner type="success" message={successMessage} /> : null}
          {error ? <NotificationBanner type="error" message={error} /> : null}
          {validationMessages.length > 0 ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <p className="font-semibold">Validation details:</p>
              <ul className="mt-1 list-disc pl-5">
                {validationMessages.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleFinalSubmit}>
          {step === 1 && (
            <div className="grid gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Full name <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" placeholder="" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Email <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Password (min 8 chars) <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" type="password" placeholder="Choose a strong password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Age <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" type="number" placeholder="Age" value={form.age} onChange={(e) => setForm((p) => ({ ...p, age: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <select className="w-full rounded-lg border p-3" value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value as Gender }))}>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Height (cm) <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" type="number" placeholder="Height (cm)" value={form.heightCm} onChange={(e) => setForm((p) => ({ ...p, heightCm: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Weight (kg) <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" type="number" placeholder="Weight (kg)" value={form.weightKg} onChange={(e) => setForm((p) => ({ ...p, weightKg: Number(e.target.value) }))} />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Target weight (kg) <span className="text-rose-500">*</span>
                </label>
                <input className="w-full rounded-lg border p-3" type="number" placeholder="Target weight (kg)" value={form.targetWeightKg} onChange={(e) => setForm((p) => ({ ...p, targetWeightKg: Number(e.target.value) }))} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-3 md:grid-cols-2">
              {[
                { value: "LOSE_WEIGHT", label: "Lose Weight" },
                { value: "GAIN_WEIGHT", label: "Gain Weight" },
                { value: "BUILD_MUSCLE", label: "Build Muscle" },
                { value: "MAINTAIN", label: "Maintain" },
              ].map((goal) => (
                <button
                  key={goal.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, goal: goal.value as Goal }))}
                  className={`rounded-xl border p-4 text-left transition ${
                    form.goal === goal.value ? "border-accent bg-blue-50" : "border-slate-300"
                  }`}
                >
                  <p className="font-semibold text-primary">{goal.label}</p>
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="grid gap-3">
              {activityCards.map((activity) => (
                <button
                  key={activity.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, activityLevel: activity.value }))}
                  className={`rounded-xl border p-4 text-left transition ${
                    form.activityLevel === activity.value ? "border-accent bg-blue-50" : "border-slate-300"
                  }`}
                >
                  <p className="font-semibold text-primary">{activity.label}</p>
                  <p className="text-sm text-slate-600">{activity.description}</p>
                </button>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Fitness Level <span className="text-rose-500">*</span>
                </p>
                <div className="grid gap-3 md:grid-cols-3">
                  {["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, fitnessLevel: level as FitnessLevel }))}
                      className={`rounded-xl border p-5 text-center font-semibold transition ${
                        form.fitnessLevel === level ? "border-accent bg-blue-50 text-primary" : "border-slate-300 text-slate-700"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">Choose Your Plan</p>
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    { key: "FREE", label: "Free", subtitle: "Starter tracking" },
                    { key: "BASIC", label: "Basic", subtitle: "More guidance" },
                    { key: "ADVANCED", label: "Advanced", subtitle: "Premium coaching" },
                  ].map((plan) => (
                    <button
                      key={plan.key}
                      type="button"
                      onClick={() => setSelectedPlan(plan.key as PlanChoice)}
                      className={`rounded-xl border p-4 text-left transition ${
                        selectedPlan === plan.key
                          ? "border-accent bg-blue-50 text-primary"
                          : "border-slate-300 text-slate-700"
                      }`}
                    >
                      <p className="font-semibold">{plan.label}</p>
                      <p className="text-xs text-slate-500">{plan.subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="rounded-lg border border-slate-300 px-5 py-2 text-slate-700"
              disabled={step === 1}
            >
              Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={() => void handleStepNext()}
                disabled={step === 1 && emailCheckLoading}
                className="rounded-lg bg-accent px-5 py-2 font-semibold text-white disabled:opacity-50"
              >
                {step === 1 && emailCheckLoading ? "Checking email…" : "Next"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-accent px-5 py-2 font-semibold text-white disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Finish"}
              </button>
            )}
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
