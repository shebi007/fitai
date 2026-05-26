import { useAuthStore } from "../store/authStore";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

const GOAL_LABELS: Record<string, string> = {
  LOSE_WEIGHT: "Lose Weight",
  GAIN_WEIGHT: "Gain Weight",
  BUILD_MUSCLE: "Build Muscle",
  MAINTAIN: "Maintain Weight",
};

const ACTIVITY_LABELS: Record<string, string> = {
  SEDENTARY: "Sedentary (desk job)",
  LIGHT: "Lightly Active (1–3 days/wk)",
  MODERATE: "Moderately Active (3–5 days/wk)",
  ACTIVE: "Very Active (6–7 days/wk)",
  ATHLETE: "Athlete Level",
};

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

const Profile = (): JSX.Element => {
  const user = useAuthStore(s => s.user);
  const isPremium = user?.planType === "PREMIUM";

  const stats = [
    { label: "Current Weight", value: `${user?.weightKg ?? "—"} kg`, icon: "⚖️" },
    { label: "Target Weight", value: `${user?.targetWeightKg ?? "—"} kg`, icon: "🎯" },
    { label: "Height", value: `${user?.heightCm ?? "—"} cm`, icon: "📏" },
    { label: "Age", value: user?.age ? `${user.age} years` : "—", icon: "🎂" },
    { label: "Gender", value: user?.gender ? user.gender.charAt(0) + user.gender.slice(1).toLowerCase() : "—", icon: "👤" },
    { label: "XP Points", value: `${user?.xpPoints ?? 0} XP`, icon: "⚡" },
    { label: "Streak", value: `${user?.streakCount ?? 0} days`, icon: "🔥" },
    { label: "Plan", value: user?.planType ?? "FREE", icon: "✦" },
  ];

  return (
    <div className="min-h-screen bg-dash-bg text-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">

        {/* Profile header */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-dash-border bg-gradient-to-br from-dash-surface via-dash-card to-dash-bg p-6 md:p-8">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-5">
            {/* Avatar */}
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-neon/10 border border-neon/30 text-4xl">
              {user?.name ? user.name[0].toUpperCase() : "A"}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white">{user?.name ?? "Athlete"}</h1>
              <p className="mt-1 text-sm text-dash-muted">{user?.email ?? ""}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full border border-neon/30 bg-neon/10 px-3 py-1 text-xs font-bold text-neon">
                  {GOAL_LABELS[user?.goal ?? ""] ?? "Goal"}
                </span>
                <span className="rounded-full border border-dash-border bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                  {LEVEL_LABELS[user?.fitnessLevel ?? ""] ?? "Beginner"}
                </span>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${isPremium ? "border-amber-400/40 bg-amber-400/10 text-amber-400" : "border-dash-border bg-white/5 text-slate-400"}`}>
                  {isPremium ? "✦ Premium" : "Free Plan"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="mb-6">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Your Stats</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(s => (
              <div key={s.label} className="rounded-xl border border-dash-border bg-dash-card p-4">
                <span className="text-xl">{s.icon}</span>
                <p className="mt-2 text-xs text-dash-muted">{s.label}</p>
                <p className="mt-1 text-lg font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Goals & Activity */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-dash-border bg-dash-card p-5">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Your Goal</h3>
            <div className="flex items-center gap-3">
              <span className="text-3xl">🎯</span>
              <div>
                <p className="font-bold text-white">{GOAL_LABELS[user?.goal ?? ""] ?? "Not set"}</p>
                <p className="text-xs text-dash-muted">Primary fitness goal</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-dash-border bg-dash-card p-5">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Activity Level</h3>
            <div className="flex items-center gap-3">
              <span className="text-3xl">⚡</span>
              <div>
                <p className="font-bold text-white">{(ACTIVITY_LABELS[user?.activityLevel ?? ""] ?? "Not set").split(" (")[0]}</p>
                <p className="text-xs text-dash-muted">
                  {ACTIVITY_LABELS[user?.activityLevel ?? ""]?.includes("(")
                    ? ACTIVITY_LABELS[user?.activityLevel ?? ""].split("(")[1]?.replace(")", "")
                    : ""}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Upgrade CTA if free */}
        {!isPremium && (
          <div className="rounded-xl border border-neon/20 bg-gradient-to-r from-sky-950/60 via-blue-950/50 to-dash-surface p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-neon">Level Up</p>
            <h3 className="mt-2 text-xl font-extrabold text-white">Unlock Premium Features</h3>
            <p className="mt-2 text-sm text-slate-400">AI Coach, advanced analytics, unlimited workout history and more.</p>
            <Link
              to="/subscription"
              className="mt-4 inline-block rounded-lg bg-neon px-6 py-2.5 text-sm font-bold text-dash-bg transition hover:opacity-90"
            >
              View Plans →
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default Profile;
