import { useEffect, useState } from "react";
import api, { ApiResponse } from "../api/axios";
import Navbar from "../components/Navbar";
import { useAuthStore } from "../store/authStore";
import { showSuccessNotification } from "../utils/notify";

interface WeightLog {
  _id: string;
  date: string;
  weightKg: number;
  bmi: number;
  notes: string;
}

interface ProgressData {
  weightLogs: WeightLog[];
  weightChange: number;
  startWeight: number;
  currentWeight: number;
  weeklyWorkouts: number;
  avgWaterMl: number;
  weeklyCaloriesLogged: number;
  streakCount: number;
  xpPoints: number;
  goalProgress: number;
  targetWeight: number;
}

interface GamStats {
  xpPoints: number;
  streakCount: number;
  fitnessLevel: string;
  totalWorkouts: number;
  earnedBadgesCount: number;
  xpProgress: number;
  nextLevelXp: number;
}

const WeightChart = ({ logs, targetWeight }: { logs: WeightLog[]; targetWeight: number }) => {
  if (logs.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-dash-muted">
        Log at least 2 weigh-ins to see your chart.
      </div>
    );
  }

  const width = 500;
  const height = 160;
  const padding = { top: 15, right: 20, bottom: 25, left: 45 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const weights = logs.map(l => l.weightKg);
  const minW = Math.min(...weights, targetWeight) - 2;
  const maxW = Math.max(...weights) + 2;
  const range = maxW - minW || 1;

  const toX = (i: number) => padding.left + (i / (logs.length - 1)) * chartW;
  const toY = (w: number) => padding.top + chartH - ((w - minW) / range) * chartH;

  const points = logs.map((l, i) => `${toX(i)},${toY(l.weightKg)}`).join(" ");
  const targetY = toY(targetWeight);

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ minWidth: 280 }}>
        <defs>
          <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => {
          const y = padding.top + t * chartH;
          const label = (maxW - t * range).toFixed(1);
          return (
            <g key={t}>
              <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#1e2d42" strokeWidth="1" />
              <text x={padding.left - 5} y={y + 4} textAnchor="end" fontSize="9" fill="#4b6080">{label}</text>
            </g>
          );
        })}

        {/* Target weight line */}
        <line x1={padding.left} y1={targetY} x2={width - padding.right} y2={targetY} stroke="#27AE60" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.6" />
        <text x={width - padding.right + 2} y={targetY + 4} fontSize="9" fill="#27AE60" opacity="0.8">Goal</text>

        {/* Weight line */}
        <polyline points={points} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {/* Area under line */}
        <polyline
          points={`${padding.left},${padding.top + chartH} ${points} ${toX(logs.length - 1)},${padding.top + chartH}`}
          fill="url(#wGrad)"
          opacity="0.15"
        />

        {/* Data points */}
        {logs.map((l, i) => (
          <circle key={i} cx={toX(i)} cy={toY(l.weightKg)} r="3.5" fill="#38bdf8" stroke="#050a12" strokeWidth="1.5" />
        ))}

        {/* X axis dates */}
        {logs
          .filter((_, i) => i === 0 || i === logs.length - 1 || (logs.length > 6 && i % Math.floor(logs.length / 4) === 0))
          .map((l) => {
            const orig = logs.indexOf(l);
            return (
              <text key={l._id} x={toX(orig)} y={height - 5} textAnchor="middle" fontSize="8" fill="#4b6080">
                {l.date.slice(5)}
              </text>
            );
          })}
      </svg>
    </div>
  );
};

const Progress = (): JSX.Element => {
  const user = useAuthStore(s => s.user);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [gamStats, setGamStats] = useState<GamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [weightInput, setWeightInput] = useState("");
  const [loggingWeight, setLoggingWeight] = useState(false);
  const [weightError, setWeightError] = useState("");

  const fetchData = async () => {
    try {
      const [progRes, gamRes] = await Promise.all([
        api.get<ApiResponse<ProgressData>>("/api/progress/summary"),
        api.get<ApiResponse<GamStats>>("/api/gamification/stats"),
      ]);
      setProgressData(progRes.data.data);
      setGamStats(gamRes.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchData(); }, []);

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const kg = parseFloat(weightInput);
    if (isNaN(kg) || kg < 20 || kg > 500) {
      setWeightError("Please enter a valid weight (20–500 kg)");
      return;
    }
    setLoggingWeight(true);
    setWeightError("");
    try {
      await api.post("/api/logs/weight", { weightKg: kg });
      showSuccessNotification("Weight Logged!", `${kg} kg recorded for today.`);
      setWeightInput("");
      await fetchData();
    } catch {
      setWeightError("Failed to log weight. Try again.");
    } finally {
      setLoggingWeight(false);
    }
  };

  const LEVEL_COLORS: Record<string, string> = {
    Beginner: "text-emerald-400",
    Warrior: "text-orange-400",
    Champion: "text-violet-400",
    Legend: "text-amber-400",
  };

  return (
    <div className="min-h-screen bg-dash-bg text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold">Progress Tracker</h1>
          <p className="mt-1 text-sm text-dash-muted">Track your transformation — weight, workouts, and milestones.</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(n => <div key={n} className="h-32 animate-pulse rounded-xl bg-dash-card" />)}
          </div>
        ) : (
          <>
            {/* Quick stats */}
            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Current Weight", value: `${progressData?.currentWeight ?? user?.weightKg ?? "—"} kg`, sub: `Target: ${progressData?.targetWeight ?? user?.targetWeightKg ?? "—"} kg`, color: "text-neon", icon: "⚖️" },
                { label: "Weight Change", value: `${progressData && progressData.weightChange >= 0 ? "+" : ""}${progressData?.weightChange ?? 0} kg`, sub: "Since first log", color: progressData?.weightChange !== undefined && progressData.weightChange < 0 ? "text-emerald-400" : "text-orange-400", icon: "📉" },
                { label: "Weekly Workouts", value: `${progressData?.weeklyWorkouts ?? 0}`, sub: "last 7 days", color: "text-violet-400", icon: "💪" },
                { label: "Goal Progress", value: `${progressData?.goalProgress ?? 0}%`, sub: "toward target weight", color: "text-amber-400", icon: "🎯" },
              ].map(s => (
                <div key={s.label} className="rounded-xl border border-dash-border bg-dash-card p-4">
                  <div className="text-xl mb-2">{s.icon}</div>
                  <p className="text-xs font-bold uppercase tracking-widest text-dash-muted">{s.label}</p>
                  <p className={`mt-1 text-2xl font-bold tabular-nums ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-dash-muted mt-0.5">{s.sub}</p>
                </div>
              ))}
            </div>

            {/* Weight log form + chart */}
            <div className="mb-6 grid gap-4 lg:grid-cols-3">
              {/* Log weight */}
              <div className="rounded-xl border border-dash-border bg-dash-card p-5">
                <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Log Today's Weight</h3>
                <form onSubmit={(e) => void handleLogWeight(e)} className="space-y-3">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="20"
                      max="500"
                      value={weightInput}
                      onChange={e => setWeightInput(e.target.value)}
                      placeholder="e.g. 75.5"
                      className="w-full rounded-xl border border-dash-border bg-dash-surface px-4 py-3 text-xl font-bold text-white text-center tabular-nums placeholder:text-dash-muted focus:border-neon/50 focus:outline-none"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-dash-muted">kg</span>
                  </div>
                  {weightError && <p className="text-xs text-rose-400">{weightError}</p>}
                  <button
                    type="submit"
                    disabled={loggingWeight || !weightInput}
                    className="w-full rounded-xl bg-neon py-3 text-sm font-bold text-dash-bg transition hover:opacity-90 disabled:opacity-60"
                  >
                    {loggingWeight ? "Logging…" : "Log Weight"}
                  </button>
                </form>

                {/* Goal progress bar */}
                {progressData && (
                  <div className="mt-5">
                    <div className="flex justify-between text-xs text-dash-muted mb-1.5">
                      <span>Goal Progress</span>
                      <span className="text-white font-bold">{progressData.goalProgress}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-dash-border overflow-hidden">
                      <div
                        className="h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-neon transition-all duration-700"
                        style={{ width: `${progressData.goalProgress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-dash-muted">
                      {progressData.weightChange < 0 ? "Lost" : "Gained"} {Math.abs(progressData.weightChange)} kg
                    </p>
                  </div>
                )}
              </div>

              {/* Weight chart */}
              <div className="rounded-xl border border-dash-border bg-dash-card p-5 lg:col-span-2">
                <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Weight History (30 days)</h3>
                <WeightChart
                  logs={progressData?.weightLogs ?? []}
                  targetWeight={progressData?.targetWeight ?? Number(user?.targetWeightKg) ?? 70}
                />
              </div>
            </div>

            {/* Gamification stats */}
            {gamStats && (
              <div className="mb-6 rounded-xl border border-dash-border bg-dash-card p-5">
                <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Fitness Level & XP</h3>
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="text-xs text-dash-muted">Level</p>
                    <p className={`text-3xl font-extrabold ${LEVEL_COLORS[gamStats.fitnessLevel] ?? "text-white"}`}>
                      {gamStats.fitnessLevel}
                    </p>
                  </div>
                  <div className="flex-1 min-w-[160px]">
                    <div className="flex justify-between text-xs text-dash-muted mb-1.5">
                      <span>{gamStats.xpPoints} XP</span>
                      <span>{gamStats.nextLevelXp} XP</span>
                    </div>
                    <div className="h-3 rounded-full bg-dash-border overflow-hidden">
                      <div
                        className="h-3 rounded-full bg-gradient-to-r from-violet-500 to-neon transition-all duration-700"
                        style={{ width: `${gamStats.xpProgress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-dash-muted">XP to next level</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-extrabold text-orange-400">{gamStats.streakCount}</p>
                    <p className="text-xs text-dash-muted">🔥 Day streak</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-extrabold text-violet-400">{gamStats.totalWorkouts}</p>
                    <p className="text-xs text-dash-muted">💪 Workouts done</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-extrabold text-amber-400">{gamStats.earnedBadgesCount}</p>
                    <p className="text-xs text-dash-muted">🏅 Badges earned</p>
                  </div>
                </div>
              </div>
            )}

            {/* Weight log list */}
            {progressData?.weightLogs && progressData.weightLogs.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-dash-muted">Log History</h3>
                <div className="rounded-xl border border-dash-border bg-dash-card overflow-hidden">
                  <div className="grid grid-cols-4 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-dash-muted border-b border-dash-border">
                    <span>Date</span><span className="text-right">Weight</span><span className="text-right">BMI</span><span className="text-right">Change</span>
                  </div>
                  {[...progressData.weightLogs].reverse().slice(0, 10).map((log, i, arr) => {
                    const prev = arr[i + 1];
                    const delta = prev ? log.weightKg - prev.weightKg : 0;
                    return (
                      <div key={log._id} className="grid grid-cols-4 px-4 py-3 text-sm border-b border-dash-border/50 last:border-0">
                        <span className="text-slate-400">{log.date}</span>
                        <span className="text-right font-bold text-white tabular-nums">{log.weightKg} kg</span>
                        <span className="text-right text-neon tabular-nums">{log.bmi?.toFixed(1) ?? "—"}</span>
                        <span className={`text-right tabular-nums font-semibold ${delta < 0 ? "text-emerald-400" : delta > 0 ? "text-rose-400" : "text-dash-muted"}`}>
                          {delta !== 0 ? `${delta > 0 ? "+" : ""}${delta.toFixed(1)}` : "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Progress;
