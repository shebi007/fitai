import { useEffect, useState } from "react";
import api, { ApiResponse } from "../api/axios";
import Navbar from "../components/Navbar";
import { showSuccessNotification } from "../utils/notify";

interface Meal {
  id: string;
  mealType: string;
  time: string;
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  tags: string[];
  ingredients: string[];
  instructions: string;
  isHalal: boolean;
}

interface DietData {
  meals: Meal[];
  summary: { totalCals: number; totalProtein: number; totalCarbs: number; totalFat: number };
  calorieTarget: number;
  loggedCalories: number;
  date: string;
}

const MEAL_TYPE_LABEL: Record<string, { label: string; icon: string; color: string }> = {
  breakfast: { label: "Breakfast", icon: "🌅", color: "text-amber-400" },
  snack: { label: "Snack", icon: "🍎", color: "text-emerald-400" },
  lunch: { label: "Lunch", icon: "☀️", color: "text-orange-400" },
  dinner: { label: "Dinner", icon: "🌙", color: "text-violet-400" },
};

const MacroPill = ({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) => (
  <div className="rounded-lg border border-dash-border bg-dash-surface px-4 py-2 text-center">
    <p className={`text-lg font-bold tabular-nums ${color}`}>{value}{unit}</p>
    <p className="text-xs text-dash-muted">{label}</p>
  </div>
);

const Diet = (): JSX.Element => {
  const [data, setData] = useState<DietData | null>(null);
  const [loading, setLoading] = useState(true);
  const [swapping, setSwapping] = useState<string | null>(null);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);

  const fetchPlan = async () => {
    try {
      const res = await api.get<ApiResponse<DietData>>("/api/diet/plan");
      setData(res.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchPlan(); }, []);

  const handleSwap = async (meal: Meal) => {
    setSwapping(meal.id);
    try {
      const res = await api.post<ApiResponse<{ meal: Meal }>>("/api/diet/swap-meal", { mealId: meal.id, mealType: meal.mealType });
      const newMeal = res.data.data.meal;
      setData(prev => prev ? {
        ...prev,
        meals: prev.meals.map(m => m.id === meal.id ? newMeal : m),
      } : prev);
      showSuccessNotification("Meal Swapped!", `Now showing: ${newMeal.name}`);
    } catch {
      // silent
    } finally {
      setSwapping(null);
    }
  };

  const caloriesPct = data ? Math.min(100, Math.round((data.loggedCalories / data.calorieTarget) * 100)) : 0;

  return (
    <div className="min-h-screen bg-dash-bg text-white">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-white">Today's Meal Plan</h1>
          <p className="mt-1 text-sm text-dash-muted">Personalized meal plan with Pakistani/Halal food options.</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3,4,5].map(n => <div key={n} className="h-24 animate-pulse rounded-xl bg-dash-card" />)}
          </div>
        ) : data ? (
          <>
            {/* Calorie progress */}
            <div className="mb-6 rounded-2xl border border-dash-border bg-dash-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-dash-muted">Daily Calories</p>
                <p className="text-sm font-bold text-white">{data.loggedCalories} / {data.calorieTarget} kcal</p>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-dash-border">
                <div
                  className="h-2.5 rounded-full bg-gradient-to-r from-neon to-emerald-400 transition-all duration-700"
                  style={{ width: `${caloriesPct}%` }}
                />
              </div>
              <p className="mt-1 text-right text-xs text-dash-muted">{caloriesPct}% of daily target</p>

              {/* Macro summary */}
              <div className="mt-4 grid grid-cols-4 gap-2">
                <MacroPill label="Calories" value={data.summary.totalCals} unit="kcal" color="text-orange-400" />
                <MacroPill label="Protein" value={data.summary.totalProtein} unit="g" color="text-emerald-400" />
                <MacroPill label="Carbs" value={data.summary.totalCarbs} unit="g" color="text-sky-400" />
                <MacroPill label="Fat" value={data.summary.totalFat} unit="g" color="text-violet-400" />
              </div>
            </div>

            {/* Meal cards */}
            <div className="space-y-3">
              {data.meals.map((meal) => {
                const meta = MEAL_TYPE_LABEL[meal.mealType] ?? { label: meal.mealType, icon: "🍽️", color: "text-white" };
                const isExpanded = expandedMeal === meal.id;
                return (
                  <div key={meal.id} className="rounded-xl border border-dash-border bg-dash-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedMeal(isExpanded ? null : meal.id)}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-dash-surface text-xl">
                          {meta.icon}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`text-xs font-bold uppercase tracking-widest ${meta.color}`}>{meta.label}</p>
                            <span className="text-xs text-dash-muted">{meal.time}</span>
                            {meal.isHalal && <span className="rounded-full bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400">HALAL</span>}
                          </div>
                          <p className="font-semibold text-white">{meal.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="font-bold text-orange-400 tabular-nums">{meal.calories}</p>
                          <p className="text-[10px] text-dash-muted">kcal</p>
                        </div>
                        <svg className={`h-4 w-4 text-dash-muted transition-transform ${isExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-dash-border px-4 pb-4 pt-3 space-y-3">
                        <p className="text-sm text-slate-400">{meal.description}</p>

                        {/* Macros */}
                        <div className="flex gap-3 text-xs">
                          <span className="rounded-lg bg-emerald-400/10 px-2 py-1 text-emerald-400 font-semibold">P: {meal.protein}g</span>
                          <span className="rounded-lg bg-sky-400/10 px-2 py-1 text-sky-400 font-semibold">C: {meal.carbs}g</span>
                          <span className="rounded-lg bg-violet-400/10 px-2 py-1 text-violet-400 font-semibold">F: {meal.fat}g</span>
                        </div>

                        {/* Ingredients */}
                        <div>
                          <p className="text-xs font-bold text-dash-muted mb-1.5">Ingredients</p>
                          <div className="flex flex-wrap gap-1.5">
                            {meal.ingredients.map(ing => (
                              <span key={ing} className="rounded-lg bg-dash-surface border border-dash-border px-2 py-1 text-xs text-slate-300">{ing}</span>
                            ))}
                          </div>
                        </div>

                        {/* Instructions */}
                        <div>
                          <p className="text-xs font-bold text-dash-muted mb-1">How to prepare</p>
                          <p className="text-sm text-slate-400">{meal.instructions}</p>
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1">
                          {meal.tags.map(tag => (
                            <span key={tag} className="rounded-full border border-dash-border px-2 py-0.5 text-[10px] text-dash-muted">{tag}</span>
                          ))}
                        </div>

                        {/* Swap button */}
                        <button
                          type="button"
                          onClick={() => void handleSwap(meal)}
                          disabled={swapping === meal.id}
                          className="w-full rounded-lg border border-neon/30 bg-neon/5 py-2 text-sm font-bold text-neon transition hover:bg-neon/10 disabled:opacity-60"
                        >
                          {swapping === meal.id ? "Finding alternative…" : "🔄 Swap this meal"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Tip */}
            <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
              <p className="text-sm text-amber-300">
                💡 <strong>Tip:</strong> These meals are calculated for your calorie target of <strong>{data.calorieTarget} kcal/day</strong>. Stay consistent for best results.
              </p>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
};

export default Diet;
