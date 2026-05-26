import { NextFunction, Response, Router } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { WeightLog } from "../models/WeightLog";
import type { IWeightLog } from "../models/WeightLog";
import { WaterLog } from "../models/WaterLog";
import type { IWaterLog } from "../models/WaterLog";
import { WorkoutSession } from "../models/WorkoutSession";
import type { IWorkoutSession } from "../models/WorkoutSession";
import { FoodLog } from "../models/FoodLog";
import type { IFoodLog } from "../models/FoodLog";
import { User } from "../models/User";

interface IUser {
  _id: unknown;
  weightKg: number;
  targetWeightKg: number;
  streakCount: number;
  xpPoints: number;
}

const router = Router();

function nDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

// GET /api/progress/summary — weekly and monthly stats
router.get("/summary", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const weekAgo = nDaysAgo(7);
    const monthAgo = nDaysAgo(30);

    const [user, weightLogs, waterLogs, workoutSessions, foodLogs] = await Promise.all([
      User.findById(userId).lean() as unknown as Promise<IUser | null>,
      WeightLog.find({ userId, date: { $gte: monthAgo } }).sort({ date: 1 }).lean() as unknown as Promise<IWeightLog[]>,
      WaterLog.find({ userId, date: { $gte: weekAgo } }).lean() as unknown as Promise<IWaterLog[]>,
      WorkoutSession.find({ userId, date: { $gte: weekAgo } }).lean() as unknown as Promise<IWorkoutSession[]>,
      FoodLog.find({ userId, date: { $gte: weekAgo } }).lean() as unknown as Promise<IFoodLog[]>,
    ]);

    if (!user) { res.status(404).json({ success: false, data: {}, message: "User not found" }); return; }

    // Weight trend
    const startWeight = weightLogs[0]?.weightKg ?? user.weightKg;
    const currentWeight = weightLogs[weightLogs.length - 1]?.weightKg ?? user.weightKg;
    const weightChange = Number((currentWeight - startWeight).toFixed(2));

    // Weekly workouts
    const weeklyWorkouts = workoutSessions.filter(s => s.date >= weekAgo && s.completed).length;

    // Average daily water (7 days)
    const avgWater = waterLogs.length > 0
      ? Math.round(waterLogs.reduce((sum, l) => sum + l.amountMl, 0) / Math.max(waterLogs.length, 1))
      : 0;

    // Weekly calories logged
    const weeklyCalories = foodLogs.reduce((sum, l) => sum + l.calories, 0);

    // Streak
    const streak = user.streakCount ?? 0;
    const xpPoints = user.xpPoints ?? 0;

    // Goal progress estimate
    const targetWeight = user.targetWeightKg;
    const totalDelta = Math.abs(Number(targetWeight) - Number(user.weightKg));
    const achieved = Math.abs(weightChange);
    const goalProgress = totalDelta > 0 ? Math.min(100, Math.round((achieved / totalDelta) * 100)) : 100;

    res.status(200).json({
      success: true,
      data: {
        weightLogs,
        weightChange,
        startWeight,
        currentWeight,
        weeklyWorkouts,
        avgWaterMl: avgWater,
        weeklyCaloriesLogged: weeklyCalories,
        streakCount: streak,
        xpPoints,
        goalProgress,
        targetWeight: Number(targetWeight),
      },
      message: "Progress summary",
    });
  } catch (error) { next(error); }
});

export default router;
