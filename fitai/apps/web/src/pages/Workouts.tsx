import { useEffect, useState } from "react";
import api, { ApiResponse } from "../api/axios";
import Navbar from "../components/Navbar";
import ExerciseAnimation from "../components/ExerciseAnimation";
import { showSuccessNotification } from "../utils/notify";

interface Exercise {
  name: string;
  muscleGroup: string[];
  equipment: string;
  difficulty: string;
  sets: number;
  repsRange: string;
  restSeconds: number;
  instructions: string[];
  caloriesPerSet: number;
}

interface DayPlan {
  day: string;
  dayName: string;
  workoutType: string;
  focus: string;
  durationMin: number;
  exercises: Exercise[];
  isRest: boolean;
}

interface WorkoutSession {
  _id: string;
  date: string;
  workoutType: string;
  durationMin: number;
  completed: boolean;
  xpEarned: number;
}

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: "text-emerald-400 bg-emerald-400/10",
  intermediate: "text-orange-400 bg-orange-400/10",
  advanced: "text-rose-400 bg-rose-400/10",
};

const Workouts = (): JSX.Element => {
  const [plan, setPlan] = useState<DayPlan[]>([]);
  const [todayIndex, setTodayIndex] = useState(0);
  const [selectedDay, setSelectedDay] = useState(0);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [planRes, histRes] = await Promise.all([
          api.get<ApiResponse<{ plan: DayPlan[]; todayIndex: number }>>("/api/workouts/plan"),
          api.get<ApiResponse<{ sessions: WorkoutSession[] }>>("/api/workouts/history"),
        ]);
        setPlan(planRes.data.data.plan);
        setTodayIndex(planRes.data.data.todayIndex);
        setSelectedDay(planRes.data.data.todayIndex);
        setHistory(histRes.data.data.sessions.slice(0, 5));
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, []);

  const today = plan[selectedDay];

  const handleLogWorkout = async () => {
    if (!today) return;
    setLogging(true);
    try {
      await api.post("/api/workouts/log", {
        workoutType: today.workoutType,
        durationMin: today.durationMin,
        completed: true,
        exercises: today.exercises.map(e => ({ name: e.name, sets: e.sets, repsOrDuration: e.repsRange, done: true })),
      });
      showSuccessNotification("Workout Logged! 🔥", `+30 XP earned for ${today.workoutType}`);
    } catch {
      // silent
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="min-h-screen bg-dash-bg text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white">Your Workout Plan</h1>
          <p className="mt-1 text-sm text-dash-muted">Personalized weekly plan based on your goal and fitness level.</p>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-7">
            {[1,2,3,4,5,6,7].map(n => <div key={n} className="h-16 animate-pulse rounded-xl bg-dash-card" />)}
          </div>
        ) : (
          <>
            {/* 7-day calendar tabs */}
            <div className="mb-6 grid grid-cols-7 gap-1 sm:gap-2">
              {plan.map((day, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedDay(idx)}
                  className={`flex flex-col items-center rounded-xl border py-3 px-1 transition ${
                    selectedDay === idx
                      ? "border-neon bg-neon/10 text-neon"
                      : idx === todayIndex
                        ? "border-orange-400/40 bg-orange-400/5 text-orange-400"
                        : "border-dash-border bg-dash-card text-slate-400 hover:border-white/20"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider">{day.dayName.slice(0, 3)}</span>
                  <span className="mt-1 text-lg">{day.isRest ? "😴" : "💪"}</span>
                  {idx === todayIndex && <span className="mt-1 text-[9px] font-bold text-orange-400 uppercase">Today</span>}
                </button>
              ))}
            </div>

            {/* Selected day detail */}
            {today && (
              <div className="mb-8 rounded-2xl border border-dash-border bg-dash-card p-6">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${today.isRest ? "bg-slate-700 text-slate-400" : "bg-neon/10 text-neon border border-neon/30"}`}>
                        {today.dayName}
                      </span>
                      {selectedDay === todayIndex && <span className="rounded-full bg-orange-400/10 border border-orange-400/30 px-2 py-0.5 text-[10px] font-bold text-orange-400 uppercase">Today</span>}
                    </div>
                    <h2 className="mt-3 text-2xl font-bold text-white">{today.workoutType}</h2>
                    <p className="mt-1 text-sm text-dash-muted">{today.focus}</p>
                  </div>
                  {!today.isRest && (
                    <div className="flex items-center gap-4 text-sm">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-neon">{today.durationMin}</p>
                        <p className="text-xs text-dash-muted">minutes</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-emerald-400">{today.exercises.length}</p>
                        <p className="text-xs text-dash-muted">exercises</p>
                      </div>
                    </div>
                  )}
                </div>

                {today.isRest ? (
                  <div className="flex flex-col items-center py-10 text-center">
                    <span className="text-6xl">😴</span>
                    <h3 className="mt-4 text-xl font-bold text-white">Rest Day</h3>
                    <p className="mt-2 text-sm text-dash-muted max-w-sm">Your muscles grow during rest. Take it easy today — light walking or stretching is fine.</p>
                  </div>
                ) : (
                  <>
                    {/* Exercise list */}
                    <div className="mb-5 space-y-3">
                      {today.exercises.map((ex, i) => (
                        <div key={ex.name} className="rounded-xl border border-dash-border bg-dash-surface">
                          <button
                            type="button"
                            onClick={() => setExpandedExercise(expandedExercise === ex.name ? null : ex.name)}
                            className="flex w-full items-center justify-between p-4 text-left"
                          >
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neon/10 text-sm font-bold text-neon">
                                {i + 1}
                              </span>
                              <div>
                                <p className="font-semibold text-white">{ex.name}</p>
                                <div className="flex flex-wrap gap-1 mt-0.5">
                                  {ex.muscleGroup.slice(0, 2).map(mg => (
                                    <span key={mg} className="text-[10px] text-dash-muted">{mg}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-right">
                              <div>
                                <p className="text-sm font-bold text-white">{ex.sets} sets</p>
                                <p className="text-xs text-dash-muted">{ex.repsRange}</p>
                              </div>
                              <div className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${DIFFICULTY_COLOR[ex.difficulty] ?? "text-slate-400 bg-slate-400/10"}`}>
                                {ex.difficulty}
                              </div>
                              <svg className={`h-4 w-4 text-dash-muted transition-transform ${expandedExercise === ex.name ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </button>
                          {expandedExercise === ex.name && (
                            <div className="border-t border-dash-border px-4 pb-4 pt-3">
                              {/* ── Exercise animation + video demo ── */}
                              <ExerciseAnimation exerciseName={ex.name} />

                              <div className="mb-3 flex flex-wrap gap-3 text-sm">
                                <span className="flex items-center gap-1 text-dash-muted">⏱️ Rest: <span className="text-white">{ex.restSeconds}s</span></span>
                                <span className="flex items-center gap-1 text-dash-muted">🔧 Equipment: <span className="text-white capitalize">{ex.equipment}</span></span>
                                <span className="flex items-center gap-1 text-dash-muted">🔥 ~<span className="text-white">{ex.sets * ex.caloriesPerSet} kcal</span></span>
                              </div>
                              <ol className="space-y-1.5 text-sm">
                                {ex.instructions.map((step, si) => (
                                  <li key={si} className="flex items-start gap-2 text-slate-400">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neon/10 text-[10px] font-bold text-neon">{si + 1}</span>
                                    {step}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Log workout button */}
                    <button
                      type="button"
                      onClick={() => void handleLogWorkout()}
                      disabled={logging}
                      className="w-full rounded-xl bg-neon py-3.5 text-sm font-bold text-dash-bg transition hover:opacity-90 disabled:opacity-60"
                    >
                      {logging ? "Logging…" : "✓ Mark Workout Complete (+30 XP)"}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Recent history */}
            {history.length > 0 && (
              <div>
                <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-dash-muted">Recent Sessions</h2>
                <div className="space-y-2">
                  {history.map(s => (
                    <div key={s._id} className="flex items-center justify-between rounded-xl border border-dash-border bg-dash-card px-4 py-3">
                      <div>
                        <p className="font-semibold text-white text-sm">{s.workoutType}</p>
                        <p className="text-xs text-dash-muted">{s.date} · {s.durationMin} min</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-orange-400">+{s.xpEarned} XP</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${s.completed ? "bg-emerald-400/10 text-emerald-400" : "bg-slate-700 text-slate-400"}`}>
                          {s.completed ? "Done" : "Partial"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Workouts;
