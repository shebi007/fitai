import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { ApiResponse } from "../api/axios";
import Navbar from "../components/Navbar";
import NotificationBanner from "../components/NotificationBanner";
import { useAuthStore } from "../store/authStore";

interface AnalysisData {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  calorieTarget: number;
  macros: { protein: number; carbs: number; fat: number; water: number };
  planSummary: string;
}

const GOAL_LABELS: Record<string, string> = {
  LOSE_WEIGHT: "Lose Weight",
  GAIN_WEIGHT: "Gain Weight",
  BUILD_MUSCLE: "Build Muscle",
  MAINTAIN: "Maintain",
};

const ACTIVITY_LABELS: Record<string, string> = {
  SEDENTARY: "Sedentary",
  LIGHT: "Light Active",
  MODERATE: "Moderately Active",
  ACTIVE: "Very Active",
  ATHLETE: "Athlete Level",
};

const LEVEL_EMOJI: Record<string, string> = {
  BEGINNER: "🌱",
  INTERMEDIATE: "🔥",
  ADVANCED: "⚡",
};

function MacroBar({
  label,
  value,
  max,
  colorClass,
  unit = "g",
}: {
  label: string;
  value: number;
  max: number;
  colorClass: string;
  unit?: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="tabular-nums text-white">
          {value}
          {unit}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-dash-border">
        <div
          className={`h-2 rounded-full ${colorClass} transition-[width] duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1 text-right text-xs text-dash-muted">{pct}% of target</p>
    </div>
  );
}

function StatCard({
  label,
  value,
  unit,
  sub,
  colorClass,
  bgClass,
  icon,
}: {
  label: string;
  value: string | number;
  unit: string;
  sub?: string;
  colorClass: string;
  bgClass: string;
  icon: string;
}) {
  return (
    <div className="group rounded-xl border border-dash-border bg-dash-card p-5 transition hover:border-neon/30">
      <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg text-xl ${bgClass}`}>
        {icon}
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-dash-muted">{label}</p>
      <p className={`mt-1 text-3xl font-bold tabular-nums ${colorClass}`}>{value}</p>
      <p className="text-xs text-dash-muted">{unit}</p>
      {sub ? <p className="mt-2 text-xs text-slate-500">{sub}</p> : null}
    </div>
  );
}

const SkeletonCard = () => (
  <div className="h-36 animate-pulse rounded-xl border border-dash-border bg-dash-card" />
);

const Dashboard = (): JSX.Element => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [waterConsumed, setWaterConsumed] = useState(0);

  const waterGoalL = analysis ? Math.round(analysis.macros.water / 1000 * 10) / 10 : 2.5;

  const handleAddWater = async (ml: number) => {
    setWaterConsumed(prev => prev + ml);
    try {
      await api.post("/api/logs/water", { amountMl: ml });
    } catch {
      // optimistic update, no error needed
    }
  };

  useEffect(() => {
    const cached = localStorage.getItem("fitai_analysis");
    if (cached) {
      try {
        setAnalysis(JSON.parse(cached) as AnalysisData);
        setLoading(false);
      } catch {
        /* ignore parse error — refetch below */
      }
    }
    const fetchAnalysis = async () => {
      try {
        const response = await api.get<ApiResponse<AnalysisData>>("/api/onboarding/analyze");
        setAnalysis(response.data.data);
        localStorage.setItem("fitai_analysis", JSON.stringify(response.data.data));
      } catch {
        if (!cached) {
          setError("Unable to load your analysis. Please refresh in a moment.");
        }
      } finally {
        setLoading(false);
      }
      // Fetch today's water
      try {
        const waterRes = await api.get<ApiResponse<{ amountMl: number }>>("/api/logs/water/today");
        setWaterConsumed(waterRes.data.data.amountMl);
      } catch {
        // silent
      }
    };
    void fetchAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goalLabel = GOAL_LABELS[user?.goal ?? ""] ?? "Your Goal";
  const activityLabel = ACTIVITY_LABELS[user?.activityLevel ?? ""] ?? "";
  const levelEmoji = LEVEL_EMOJI[user?.fitnessLevel ?? ""] ?? "🏋️";
  const isPremium = user?.planType === "PREMIUM";
  const weightDelta = user
    ? Math.abs(Number(user.targetWeightKg) - Number(user.weightKg))
    : 0;

  return (
    <div className="min-h-screen bg-dash-bg text-white">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">

        {/* ── HERO ──────────────────────────────────────────────── */}
        <section className="relative mb-8 overflow-hidden rounded-2xl border border-dash-border bg-gradient-to-br from-dash-surface via-dash-card to-dash-bg p-6 md:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-neon/8 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-56 w-56 rounded-full bg-blue-600/8 blur-3xl" />

          <div className="relative">
            <span className="inline-block rounded-full border border-neon/30 bg-neon/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-neon">
              {goalLabel}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">
              Welcome back,{" "}
              <span className="text-neon">{user?.name ?? "Athlete"}</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              {analysis?.planSummary ??
                "Your personalized fitness plan is ready. Stay consistent — every rep and every meal gets you closer."}
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-medium">
              <span className="rounded-lg border border-dash-border bg-white/5 px-3 py-1.5 text-slate-300">
                {activityLabel}
              </span>
              <span className="rounded-lg border border-dash-border bg-white/5 px-3 py-1.5 text-slate-300">
                {levelEmoji} {user?.fitnessLevel ?? "Beginner"}
              </span>
              {weightDelta > 0 && (
                <span className="rounded-lg border border-dash-border bg-white/5 px-3 py-1.5 text-slate-300">
                  🎯 {weightDelta} kg to goal
                </span>
              )}
              <span
                className={`rounded-lg border px-3 py-1.5 font-bold ${
                  isPremium
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
                    : "border-neon/30 bg-neon/10 text-neon"
                }`}
              >
                ✦ {user?.planType ?? "FREE"} Plan
              </span>
            </div>
          </div>
        </section>

        {/* ── DAILY OVERVIEW WIDGETS ─────────────────────────────── */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Calories Ring */}
          <div className="rounded-xl border border-dash-border bg-dash-card p-5 flex flex-col items-center">
            <p className="text-xs font-bold uppercase tracking-widest text-dash-muted mb-3">Daily Calories</p>
            <div className="relative">
              <svg width="90" height="90" className="-rotate-90">
                <circle cx="45" cy="45" r="38" stroke="#1e2d42" strokeWidth="8" fill="none" />
                <circle
                  cx="45" cy="45" r="38"
                  stroke="#38bdf8" strokeWidth="8" fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 38}`}
                  strokeDashoffset={`${2 * Math.PI * 38 * (1 - Math.min(1, (waterConsumed / (analysis?.calorieTarget ?? 2000))))}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-white tabular-nums">0</span>
                <span className="text-[10px] text-dash-muted">consumed</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-dash-muted">Target: <span className="text-white font-semibold">{analysis?.calorieTarget ?? '--'} kcal</span></p>
            <Link to="/diet" className="mt-3 text-xs font-bold text-neon hover:underline">Log Food →</Link>
          </div>

          {/* Water Tracker */}
          <div className="rounded-xl border border-dash-border bg-dash-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-dash-muted mb-3">Water Intake</p>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-2xl font-bold text-cyan-400 tabular-nums">{(waterConsumed / 1000).toFixed(1)}</span>
              <span className="text-xs text-dash-muted mb-1">/ {waterGoalL}L</span>
            </div>
            <div className="h-2 w-full rounded-full bg-dash-border mb-3 overflow-hidden">
              <div
                className="h-2 rounded-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((waterConsumed / (waterGoalL * 1000)) * 100))}%` }}
              />
            </div>
            <div className="flex gap-2">
              {[250, 500].map(ml => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => void handleAddWater(ml)}
                  className="flex-1 rounded-lg border border-cyan-400/30 bg-cyan-400/10 py-1.5 text-xs font-bold text-cyan-400 hover:bg-cyan-400/20 transition"
                >
                  +{ml}ml
                </button>
              ))}
            </div>
          </div>

          {/* Streak */}
          <div className="rounded-xl border border-dash-border bg-dash-card p-5 flex flex-col items-center justify-center">
            <p className="text-xs font-bold uppercase tracking-widest text-dash-muted mb-2">Streak</p>
            <div className="text-5xl font-extrabold text-orange-400 tabular-nums">{user?.streakCount ?? 0}</div>
            <p className="mt-1 text-xs text-dash-muted">consecutive days</p>
            <div className="mt-2 flex items-center gap-1 text-xs text-orange-400 font-semibold">
              🔥 Keep it up!
            </div>
          </div>

          {/* Today's Workout */}
          <Link
            to="/workouts"
            className="rounded-xl border border-dash-border bg-dash-card p-5 flex flex-col justify-between hover:border-neon/30 transition group"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-dash-muted mb-2">Today's Workout</p>
            <div>
              <div className="text-2xl mb-1">💪</div>
              <p className="font-bold text-white text-sm">View Today's Plan</p>
              <p className="text-xs text-dash-muted mt-1">Tap to see exercises</p>
            </div>
            <span className="mt-3 text-xs font-bold text-neon group-hover:underline">Start Workout →</span>
          </Link>
        </section>

        {/* ── ERROR ─────────────────────────────────────────────── */}
        {error ? (
          <div className="mb-6">
            <NotificationBanner type="error" message={error} />
          </div>
        ) : null}

        {/* ── TODAY'S SNAPSHOT ──────────────────────────────────── */}
        <section className="mb-8">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">
            Today's Snapshot
          </h2>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => <SkeletonCard key={n} />)}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon="🔥"
                label="Calorie Target"
                value={analysis?.calorieTarget ?? "--"}
                unit="kcal / day"
                sub="Recommended intake"
                colorClass="text-orange-400"
                bgClass="bg-orange-400/10"
              />
              <StatCard
                icon="⚖️"
                label="BMI"
                value={analysis?.bmi ?? "--"}
                unit={analysis?.bmiCategory ?? "Body Mass Index"}
                colorClass="text-neon"
                bgClass="bg-neon/10"
              />
              <StatCard
                icon="💪"
                label="Daily Protein"
                value={analysis?.macros?.protein ?? "--"}
                unit="g per day"
                sub="Muscle repair & growth"
                colorClass="text-emerald-400"
                bgClass="bg-emerald-400/10"
              />
              <StatCard
                icon="💧"
                label="Water Intake"
                value={analysis?.macros?.water ?? "--"}
                unit="litres / day"
                sub="Stay hydrated"
                colorClass="text-cyan-400"
                bgClass="bg-cyan-400/10"
              />
            </div>
          )}
        </section>

        {/* ── MACROS + BODY METRICS ─────────────────────────────── */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Macro breakdown */}
          <div className="rounded-xl border border-dash-border bg-dash-card p-6">
            <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-dash-muted">
              Macro Breakdown
            </h3>
            {loading ? (
              <div className="space-y-5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-8 animate-pulse rounded bg-dash-border" />
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                <MacroBar
                  label="Protein"
                  value={analysis?.macros?.protein ?? 0}
                  max={220}
                  colorClass="bg-emerald-500"
                />
                <MacroBar
                  label="Carbohydrates"
                  value={analysis?.macros?.carbs ?? 0}
                  max={400}
                  colorClass="bg-sky-500"
                />
                <MacroBar
                  label="Fats"
                  value={analysis?.macros?.fat ?? 0}
                  max={110}
                  colorClass="bg-orange-400"
                />
              </div>
            )}
          </div>

          {/* Body metrics */}
          <div className="rounded-xl border border-dash-border bg-dash-card p-6">
            <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-dash-muted">
              Body Metrics
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: "BMR",
                  value: loading ? "—" : (analysis?.bmr ?? "—"),
                  unit: "kcal/day",
                  desc: "Calories at complete rest",
                  color: "text-violet-400",
                },
                {
                  label: "TDEE",
                  value: loading ? "—" : (analysis?.tdee ?? "—"),
                  unit: "kcal/day",
                  desc: "Total daily energy spend",
                  color: "text-pink-400",
                },
                {
                  label: "Height",
                  value: user?.heightCm ?? "—",
                  unit: "cm",
                  desc: "Recorded at onboarding",
                  color: "text-sky-400",
                },
                {
                  label: "Current Weight",
                  value: user?.weightKg ?? "—",
                  unit: "kg",
                  desc: `Target: ${user?.targetWeightKg ?? "—"} kg`,
                  color: "text-emerald-400",
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-dash-border bg-dash-surface p-4"
                >
                  <p className="text-xs text-dash-muted">{m.label}</p>
                  <p className={`mt-1 text-2xl font-bold tabular-nums ${m.color}`}>{m.value}</p>
                  <p className="text-xs text-dash-muted">{m.unit}</p>
                  <p className="mt-1 text-xs text-slate-600">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── AI FEATURES ───────────────────────────────────────── */}
        <section className="mb-8">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">
            What FitAI Gives You
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: "⚡",
                badge: "AI-Powered",
                title: "Adaptive Progression",
                body: "Your targets adjust as your body changes. No stalling — the algorithm always knows your next step.",
                accent: "text-neon",
                borderHover: "hover:border-neon/30",
              },
              {
                icon: "🎯",
                badge: "Precision",
                title: "Macro & Calorie Targets",
                body: "Every gram of protein, carb, and fat is calculated from your body data, goal, and activity level.",
                accent: "text-emerald-400",
                borderHover: "hover:border-emerald-400/30",
              },
              {
                icon: "📈",
                badge: "Analytics",
                title: "Real Progress Tracking",
                body: "Monitor BMI, BMR, TDEE and macro adherence. See your transformation in real numbers.",
                accent: "text-violet-400",
                borderHover: "hover:border-violet-400/30",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className={`rounded-xl border border-dash-border bg-dash-card p-5 transition ${feat.borderHover}`}
              >
                <span className="text-3xl">{feat.icon}</span>
                <p className={`mt-3 text-xs font-bold uppercase tracking-widest ${feat.accent}`}>
                  {feat.badge}
                </p>
                <h3 className="mt-1 font-bold text-white">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── UPGRADE / PREMIUM BANNER ──────────────────────────── */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-neon/20 bg-gradient-to-r from-sky-950/60 via-blue-950/50 to-dash-surface p-6 text-center md:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-neon">
            {isPremium ? "Premium Member" : "Level Up Your Training"}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-white md:text-3xl">
            {isPremium
              ? "You Have Full Access 🎉"
              : "Build Muscle. Burn Fat. No Guessing."}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            {isPremium
              ? "Enjoy adaptive workouts, full macro coaching, and advanced body composition analytics."
              : "Upgrade to unlock adaptive workouts, wearable sync, and full AI nutrition coaching tailored to your goals."}
          </p>
          {!isPremium && (
            <button
              type="button"
              onClick={() => navigate('/subscription')}
              className="mt-5 inline-block rounded-lg bg-neon px-6 py-2.5 text-sm font-bold text-dash-bg transition hover:opacity-90"
            >
              Upgrade Plan →
            </button>
          )}
        </section>

        {/* ── STATS STRIP ───────────────────────────────────────── */}
        <section className="rounded-xl border border-dash-border bg-dash-card px-6 py-5">
          <div className="grid divide-y divide-dash-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { stat: "100M+", label: "Smart workouts completed" },
              { stat: "5M+", label: "Athletes on the platform" },
              { stat: "4.8 ★", label: "Average user rating" },
            ].map((item) => (
              <div key={item.label} className="py-4 text-center sm:px-6 sm:py-0">
                <p className="text-2xl font-extrabold text-neon">{item.stat}</p>
                <p className="mt-1 text-xs text-dash-muted">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
};

export default Dashboard;
