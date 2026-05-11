import { useEffect, useState } from "react";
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

const Dashboard = (): JSX.Element => {
  const user = useAuthStore((state) => state.user);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await api.get<ApiResponse<AnalysisData>>("/api/onboarding/analyze");
        setAnalysis(response.data.data);
      } catch {
        setError("Unable to load your latest analysis right now. Please refresh in a moment.");
      } finally {
        setLoading(false);
      }
    };

    void fetchAnalysis();
  }, []);

  return (
    <div className="fitness-bg min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Navbar />
        <div className="mb-6 rounded-2xl bg-white p-5 shadow">
          <h1 className="text-3xl font-bold text-primary">Welcome back {user?.name || "Athlete"}!</h1>
          <p className="mt-1 text-slate-600">Your daily transformation snapshot.</p>
          <p className="mt-2 text-sm text-slate-500">
            Stay consistent: every rep and every meal gets you closer to your goal.
          </p>
        </div>
        {error ? (
          <div className="mb-4">
            <NotificationBanner type="error" message={error} />
          </div>
        ) : null}

        {loading ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((card) => (
              <div key={card} className="h-32 animate-pulse rounded-xl bg-white/95 shadow" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-slate-500">BMI</p>
              <p className="mt-2 text-2xl font-bold text-primary">{analysis?.bmi ?? "--"}</p>
              <p className="text-sm text-slate-600">{analysis?.bmiCategory ?? "N/A"}</p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-slate-500">Calorie Target</p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {analysis?.calorieTarget ?? "--"} kcal
              </p>
              <p className="text-sm text-slate-600">Daily recommended intake</p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow">
              <p className="text-sm text-slate-500">Today's Goal</p>
              <p className="mt-2 text-2xl font-bold text-primary">{analysis?.planSummary ?? "--"}</p>
              <p className="text-sm text-slate-600">Stay consistent and keep your streak alive.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
