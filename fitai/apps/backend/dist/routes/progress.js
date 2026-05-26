"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const WeightLog_1 = require("../models/WeightLog");
const WaterLog_1 = require("../models/WaterLog");
const WorkoutSession_1 = require("../models/WorkoutSession");
const FoodLog_1 = require("../models/FoodLog");
const User_1 = require("../models/User");
const router = (0, express_1.Router)();
function nDaysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
}
// GET /api/progress/summary — weekly and monthly stats
router.get("/summary", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const weekAgo = nDaysAgo(7);
        const monthAgo = nDaysAgo(30);
        const [user, weightLogs, waterLogs, workoutSessions, foodLogs] = await Promise.all([
            User_1.User.findById(userId).lean(),
            WeightLog_1.WeightLog.find({ userId, date: { $gte: monthAgo } }).sort({ date: 1 }).lean(),
            WaterLog_1.WaterLog.find({ userId, date: { $gte: weekAgo } }).lean(),
            WorkoutSession_1.WorkoutSession.find({ userId, date: { $gte: weekAgo } }).lean(),
            FoodLog_1.FoodLog.find({ userId, date: { $gte: weekAgo } }).lean(),
        ]);
        if (!user) {
            res.status(404).json({ success: false, data: {}, message: "User not found" });
            return;
        }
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
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
