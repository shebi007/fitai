"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const User_1 = require("../models/User");
const WorkoutSession_1 = require("../models/WorkoutSession");
const router = (0, express_1.Router)();
function getBadges(totalWorkouts, streak, xpPoints) {
    return [
        { id: "first_workout", name: "First Step", description: "Complete your first workout", icon: "🏃", earned: totalWorkouts >= 1 },
        { id: "10_workouts", name: "Getting Stronger", description: "Complete 10 workouts", icon: "💪", earned: totalWorkouts >= 10 },
        { id: "25_workouts", name: "Warrior", description: "Complete 25 workouts", icon: "⚔️", earned: totalWorkouts >= 25 },
        { id: "50_workouts", name: "Champion", description: "Complete 50 workouts", icon: "🏆", earned: totalWorkouts >= 50 },
        { id: "streak_7", name: "Week Warrior", description: "Maintain a 7-day streak", icon: "🔥", earned: streak >= 7 },
        { id: "streak_30", name: "Monthly Legend", description: "Maintain a 30-day streak", icon: "🌟", earned: streak >= 30 },
        { id: "xp_100", name: "XP Hunter", description: "Earn 100 XP points", icon: "⚡", earned: xpPoints >= 100 },
        { id: "xp_500", name: "XP Master", description: "Earn 500 XP points", icon: "💎", earned: xpPoints >= 500 },
    ];
}
function getFitnessLevel(xpPoints) {
    if (xpPoints >= 1000)
        return "Legend";
    if (xpPoints >= 500)
        return "Champion";
    if (xpPoints >= 200)
        return "Warrior";
    return "Beginner";
}
// GET /api/gamification/stats
router.get("/stats", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const user = await User_1.User.findById(userId).lean();
        if (!user) {
            res.status(404).json({ success: false, data: {}, message: "User not found" });
            return;
        }
        const totalWorkouts = await WorkoutSession_1.WorkoutSession.countDocuments({ userId, completed: true });
        const badges = getBadges(totalWorkouts, user.streakCount ?? 0, user.xpPoints ?? 0);
        const earnedBadges = badges.filter(b => b.earned);
        const fitnessLevel = getFitnessLevel(user.xpPoints ?? 0);
        // XP to next level
        const xpThresholds = [0, 200, 500, 1000];
        const currentXp = user.xpPoints ?? 0;
        const nextThreshold = xpThresholds.find(t => t > currentXp) ?? 1000;
        const prevThreshold = xpThresholds.filter(t => t <= currentXp).pop() ?? 0;
        const xpProgress = Math.round(((currentXp - prevThreshold) / (nextThreshold - prevThreshold)) * 100);
        res.status(200).json({
            success: true,
            data: {
                xpPoints: currentXp,
                streakCount: user.streakCount ?? 0,
                fitnessLevel,
                totalWorkouts,
                badges,
                earnedBadgesCount: earnedBadges.length,
                xpProgress,
                nextLevelXp: nextThreshold,
            },
            message: "Gamification stats",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
