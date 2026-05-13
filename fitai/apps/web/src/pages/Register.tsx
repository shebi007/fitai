import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { ApiResponse } from "../api/axios";
import ProductLogo from "../components/ProductLogo";
import { useAuthStore, User } from "../store/authStore";
import { parseApiError } from "../utils/apiError";
import { showSuccessNotification } from "../utils/notify";

type Goal = "LOSE_WEIGHT" | "GAIN_WEIGHT" | "BUILD_MUSCLE" | "MAINTAIN";
type ActivityLevel = "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE" | "ATHLETE";
type FitnessLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type Gender = "MALE" | "FEMALE" | "OTHER";

interface FormState {
  name: string;
  goal: Goal;
  fitnessLevel: FitnessLevel;
  activityLevel: ActivityLevel;
  gender: Gender;
  age: string;
  heightCm: string;
  weightKg: string;
  targetWeightKg: string;
  planType: "FREE" | "PREMIUM";
  email: string;
  password: string;
}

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

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const TOTAL_STEPS = 11;

const GOALS: Array<{ value: Goal; label: string; emoji: string; desc: string }> = [
  { value: "BUILD_MUSCLE", label: "Build Muscle", emoji: "💪", desc: "Increase strength and size" },
  { value: "LOSE_WEIGHT", label: "Lose Weight", emoji: "🔥", desc: "Burn fat, get lean" },
  { value: "GAIN_WEIGHT", label: "Gain Weight", emoji: "📈", desc: "Healthy weight gain" },
  { value: "MAINTAIN", label: "Maintain", emoji: "⚖️", desc: "Stay in shape" },
];

const FITNESS_LEVELS: Array<{ value: FitnessLevel; label: string; emoji: string; desc: string }> = [
  { value: "BEGINNER", label: "Beginner", emoji: "🌱", desc: "New to structured training" },
  { value: "INTERMEDIATE", label: "Intermediate", emoji: "🔥", desc: "Training for 1–3 years" },
  { value: "ADVANCED", label: "Advanced", emoji: "⚡", desc: "Serious athlete, 3+ years" },
];

const ACTIVITY_LEVELS: Array<{ value: ActivityLevel; label: string; emoji: string; desc: string }> = [
  { value: "SEDENTARY", label: "Sedentary", emoji: "🪑", desc: "Desk job, little movement" },
  { value: "LIGHT", label: "Light", emoji: "🚶", desc: "Light training 1–3 days/week" },
  { value: "MODERATE", label: "Moderate", emoji: "🏃", desc: "Workouts 3–5 days/week" },
  { value: "ACTIVE", label: "Active", emoji: "🏋️", desc: "Intense training 6–7 days" },
  { value: "ATHLETE", label: "Athlete", emoji: "🏆", desc: "Professional-level load" },
];

const GENDERS: Array<{ value: Gender; label: string; emoji: string }> = [
  { value: "MALE", label: "Male", emoji: "♂️" },
  { value: "FEMALE", label: "Female", emoji: "♀️" },
  { value: "OTHER", label: "Other", emoji: "⚧" },
];

const PLANS: Array<{ value: "FREE" | "PREMIUM"; label: string; badge: string; features: string[] }> = [
  {
    value: "FREE",
    label: "Free",
    badge: "",
    features: ["Calorie & macro targets", "BMI & BMR tracking", "Basic plan summary"],
  },
  {
    value: "PREMIUM",
    label: "Premium",
    badge: "Most Popular",
    features: ["Everything in Free", "Adaptive AI progression", "Full nutrition coaching", "Priority support"],
  },
];

function OptionButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`onboarding-option${selected ? " selected" : ""}`}
    >
      {children}
    </button>
  );
}

const Register = (): JSX.Element => {
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stepKey, setStepKey] = useState(0);
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("0");
  const inputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>({
    name: "",
    goal: "BUILD_MUSCLE",
    fitnessLevel: "BEGINNER",
    activityLevel: "MODERATE",
    gender: "MALE",
    age: "",
    heightCm: "",
    weightKg: "",
    targetWeightKg: "",
    planType: "FREE",
    email: "",
    password: "",
  });

  const progress = Math.round((step / TOTAL_STEPS) * 100);

  useEffect(() => {
    setStepKey((k) => k + 1);
    setError("");
    setTimeout(() => inputRef.current?.focus(), 80);
  }, [step]);

  const goBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const validate = (): string => {
    switch (step) {
      case 1:
        return form.name.trim() ? "" : "Please enter your name.";
      case 6:
        return Number(form.age) >= 10 && Number(form.age) <= 100
          ? ""
          : "Please enter a valid age (10–100).";
      case 7: {
        if (heightUnit === "ft") {
          if (!heightFt) return "Please enter your height in feet.";
          const cm = Number(heightFt) * 30.48 + Number(heightIn) * 2.54;
          return cm >= 100 && cm <= 250 ? "" : "Please enter a valid height (3′4″ – 8′2″).";
        }
        return Number(form.heightCm) >= 100 && Number(form.heightCm) <= 250
          ? ""
          : "Please enter a valid height (100–250 cm).";
      }
      case 8:
        return Number(form.weightKg) >= 30 && Number(form.weightKg) <= 300
          ? ""
          : "Please enter a valid weight (30–300 kg).";
      case 9:
        return Number(form.targetWeightKg) >= 30 && Number(form.targetWeightKg) <= 300
          ? ""
          : "Please enter a valid target weight (30–300 kg).";
      case 11:
        if (!isValidEmail(form.email)) return "Please enter a valid email address.";
        if (form.password.length < 8) return "Password must be at least 8 characters.";
        return "";
      default:
        return "";
    }
  };

  const handleContinue = async () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");

    // Convert ft/in → cm before leaving height step
    if (step === 7 && heightUnit === "ft") {
      const cm = Math.round(Number(heightFt) * 30.48 + Number(heightIn) * 2.54);
      setForm((p) => ({ ...p, heightCm: String(cm) }));
    }

    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }

    // Step 11: email check + register
    setLoading(true);
    try {
      const emailCheck = await api.post<ApiResponse<{ available: boolean }>>(
        "/api/auth/check-email",
        { email: form.email.trim() }
      );
      if (!emailCheck.data.data.available) {
        setError("This email is already registered. Sign in or use a different one.");
        setLoading(false);
        return;
      }

      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        age: Number(form.age),
        gender: form.gender,
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
        targetWeightKg: Number(form.targetWeightKg),
        goal: form.goal,
        activityLevel: form.activityLevel,
        fitnessLevel: form.fitnessLevel,
        planType: form.planType,
      };

      const regRes = await api.post<ApiResponse<RegisterData>>("/api/auth/register", payload);
      loginStore(regRes.data.data.user, regRes.data.data.token);
      updateUser({ planType: form.planType });
      localStorage.setItem("fitai_token", regRes.data.data.token);

      const analysisRes = await api.post<ApiResponse<AnalysisData>>("/api/onboarding/analyze");
      localStorage.setItem("fitai_analysis", JSON.stringify(analysisRes.data.data));

      showSuccessNotification("Welcome to FitAI!", "Your personalized plan is ready.");
      navigate("/dashboard");
    } catch (err) {
      setError(parseApiError(err).description);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") void handleContinue();
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: value }));

  const isLastStep = step === TOTAL_STEPS;

  return (
    <div className="onboarding-bg flex min-h-screen flex-col">

      {/* ── HEADER ───────────────────────────────────── */}
    

      {/* ── STEP CONTENT + BUTTON (together, vertically centered) ── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-10 px-5 py-4 md:px-8">
        <div key={stepKey} className="onboarding-step w-[70vw] max-w-[500px]">
        <header className="relative z-10 flex items-center justify-between  py-4">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 1}
          aria-label="Go back"
          className="flex h-9 w-9 items-center  rounded-full text-white/50 transition hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-0"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M13 4L7 10L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <ProductLogo variant="dark" imageClassName="h-7 w-7 shrink-0" className="gap-1.5" />

        <div className="w-9" />
      </header>

      {/* ── PROGRESS ─────────────────────────────────── */}
      <div className="relative z-10 px-5 md:px-8 mb-10">
        <div className="mx-auto max-w-sm">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-1 rounded-full bg-sky-400 transition-[width] duration-400 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-center text-base font-medium text-white/30">
            Step {step} of {TOTAL_STEPS}
          </p>
        </div>
      </div>
          {/* Step 1 – Name */}
          {step === 1 && (
            <>
              <h1 className="mb-8 text-center text-2xl font-bold text-white md:text-3xl">
                What is your name?
              </h1>
              <input
                ref={inputRef}
                type="text"
                className="onboarding-input"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="given-name"
              />
            </>
          )}

          {/* Step 2 – Goal */}
          {step === 2 && (
            <>
              <h1 className="mb-6 text-center text-2xl font-bold text-white md:text-3xl">
                What is your primary goal?
              </h1>
              <div className="space-y-3">
                {GOALS.map((g) => (
                  <OptionButton
                    key={g.value}
                    selected={form.goal === g.value}
                    onClick={() => set("goal", g.value)}
                  >
                    <span className="mr-3 text-lg">{g.emoji}</span>
                    <span className="font-semibold">{g.label}</span>
                    <span className="ml-2 text-sm text-white/50">— {g.desc}</span>
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 3 – Fitness Level */}
          {step === 3 && (
            <>
              <h1 className="mb-6 text-center text-2xl font-bold text-white md:text-3xl">
                What's your fitness level?
              </h1>
              <div className="space-y-3">
                {FITNESS_LEVELS.map((f) => (
                  <OptionButton
                    key={f.value}
                    selected={form.fitnessLevel === f.value}
                    onClick={() => set("fitnessLevel", f.value)}
                  >
                    <span className="mr-3 text-lg">{f.emoji}</span>
                    <span className="font-semibold">{f.label}</span>
                    <span className="ml-2 text-sm text-white/50">— {f.desc}</span>
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 4 – Activity Level */}
          {step === 4 && (
            <>
              <h1 className="mb-6 text-center text-2xl font-bold text-white md:text-3xl">
                How active are you?
              </h1>
              <div className="space-y-3">
                {ACTIVITY_LEVELS.map((a) => (
                  <OptionButton
                    key={a.value}
                    selected={form.activityLevel === a.value}
                    onClick={() => set("activityLevel", a.value)}
                  >
                    <span className="mr-3 text-lg">{a.emoji}</span>
                    <span className="font-semibold">{a.label}</span>
                    <span className="ml-2 text-sm text-white/50">— {a.desc}</span>
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 5 – Gender */}
          {step === 5 && (
            <>
              <h1 className="mb-6 text-center text-2xl font-bold text-white md:text-3xl">
                What is your gender?
              </h1>
              <div className="space-y-3">
                {GENDERS.map((g) => (
                  <OptionButton
                    key={g.value}
                    selected={form.gender === g.value}
                    onClick={() => set("gender", g.value)}
                  >
                    <span className="mr-3 text-xl">{g.emoji}</span>
                    <span className="font-semibold">{g.label}</span>
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 6 – Age */}
          {step === 6 && (
            <>
              <h1 className="mb-8 text-center text-2xl font-bold text-white md:text-3xl">
                How old are you?
              </h1>
              <input
                ref={inputRef}
                type="number"
                className="onboarding-input"
                placeholder="Age"
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
                onKeyDown={onKeyDown}
                min={10}
                max={100}
              />
              <p className="mt-3 text-center text-xs text-white/30">years old</p>
            </>
          )}

          {/* Step 7 – Height */}
          {step === 7 && (
            <>
              <h1 className="mb-5 text-center text-2xl font-bold text-white md:text-3xl">
                What is your height?
              </h1>

              {/* Unit toggle */}
              <div className="mb-5 flex justify-center">
                <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-1">
                  {(["cm", "ft"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setHeightUnit(u)}
                      className={`rounded-full px-5 py-1.5 text-sm font-semibold transition ${
                        heightUnit === u
                          ? "bg-sky-400 text-dash-bg"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {u === "cm" ? "cm" : "ft / in"}
                    </button>
                  ))}
                </div>
              </div>

              {heightUnit === "cm" ? (
                <>
                  <input
                    ref={inputRef}
                    type="number"
                    className="onboarding-input"
                    placeholder="170"
                    value={form.heightCm}
                    onChange={(e) => set("heightCm", e.target.value)}
                    onKeyDown={onKeyDown}
                    min={100}
                    max={250}
                  />
                  <p className="mt-2 text-center text-xs text-white/30">centimetres</p>
                </>
              ) : (
                <>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <input
                        ref={inputRef}
                        type="number"
                        className="onboarding-input"
                        placeholder="5"
                        value={heightFt}
                        onChange={(e) => setHeightFt(e.target.value)}
                        min={3}
                        max={8}
                      />
                      <p className="mt-1.5 text-center text-xs text-white/30">feet</p>
                    </div>
                    <div className="flex-1">
                      <input
                        type="number"
                        className="onboarding-input"
                        placeholder="10"
                        value={heightIn}
                        onChange={(e) => setHeightIn(e.target.value)}
                        onKeyDown={onKeyDown}
                        min={0}
                        max={11}
                      />
                      <p className="mt-1.5 text-center text-xs text-white/30">inches</p>
                    </div>
                  </div>
                  {heightFt && (
                    <p className="mt-3 text-center text-xs text-white/25">
                      ≈ {Math.round(Number(heightFt) * 30.48 + Number(heightIn) * 2.54)} cm
                    </p>
                  )}
                </>
              )}
            </>
          )}

          {/* Step 8 – Weight */}
          {step === 8 && (
            <>
              <h1 className="mb-8 text-center text-2xl font-bold text-white md:text-3xl">
                What is your current weight?
              </h1>
              <input
                ref={inputRef}
                type="number"
                className="onboarding-input"
                placeholder="70"
                value={form.weightKg}
                onChange={(e) => set("weightKg", e.target.value)}
                onKeyDown={onKeyDown}
                min={30}
                max={300}
              />
              <p className="mt-3 text-center text-xs text-white/30">kilograms (kg)</p>
            </>
          )}

          {/* Step 9 – Target Weight */}
          {step === 9 && (
            <>
              <h1 className="mb-8 text-center text-2xl font-bold text-white md:text-3xl">
                What is your target weight?
              </h1>
              <input
                ref={inputRef}
                type="number"
                className="onboarding-input"
                placeholder="65"
                value={form.targetWeightKg}
                onChange={(e) => set("targetWeightKg", e.target.value)}
                onKeyDown={onKeyDown}
                min={30}
                max={300}
              />
              <p className="mt-3 text-center text-xs text-white/30">kilograms (kg)</p>
            </>
          )}

          {/* Step 10 – Plan */}
          {step === 10 && (
            <>
              <h1 className="mb-6 text-center text-2xl font-bold text-white md:text-3xl">
                Choose your training plan
              </h1>
              <div className="space-y-3">
                {PLANS.map((p) => (
                  <OptionButton
                    key={p.value}
                    selected={form.planType === p.value}
                    onClick={() => set("planType", p.value)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-white">{p.label}</span>
                      {p.badge ? (
                        <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-xs font-bold text-sky-400">
                          {p.badge}
                        </span>
                      ) : null}
                    </div>
                    <ul className="mt-1.5 space-y-0.5">
                      {p.features.map((f) => (
                        <li key={f} className="text-xs text-white/55">
                          ✓ {f}
                        </li>
                      ))}
                    </ul>
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 11 – Account (email + password, LAST) */}
          {step === 11 && (
            <>
              <h1 className="mb-2 text-center text-2xl font-bold text-white md:text-3xl">
                Create your account
              </h1>
              <p className="mb-7 text-center text-sm text-white/40">
                Almost done! Save your personalised plan.
              </p>
              <div className="space-y-3">
                <input
                  ref={inputRef}
                  type="email"
                  className="onboarding-input text-base"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  autoComplete="email"
                />
                <input
                  type="password"
                  className="onboarding-input text-base"
                  placeholder="Password (min 8 chars)"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  onKeyDown={onKeyDown}
                  autoComplete="new-password"
                />
              </div>
            </>
          )}

          {/* Error */}
          {error ? (
            <p className="mt-4 text-center text-sm font-medium text-rose-400">{error}</p>
          ) : null}
        </div>

        {/* ── CONTINUE BUTTON (same flex parent → no large gap) ── */}
        <div className="w-[70vw] max-w-[500px] space-y-3">
          <button
            type="button"
            onClick={() => void handleContinue()}
            disabled={loading}
            className="w-full rounded-full bg-sky-400 py-3.5 text-sm font-bold text-dash-bg transition hover:bg-sky-300 disabled:opacity-60"
          >
            {loading
              ? "Creating account…"
              : isLastStep
              ? "Start Training →"
              : "Continue"}
          </button>

          <p className="text-center text-lg text-white/30">
            Already have an account?{" "}
            <Link to="/login" className="text-sky-400 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
