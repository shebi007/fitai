"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const User_1 = require("../models/User");
const auth_1 = require("../middleware/auth");
const calculations_1 = require("../utils/calculations");
const router = (0, express_1.Router)();
async function analyzeForUser(req, res, next) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, data: {}, message: "Unauthorized" });
            return;
        }
        const user = await User_1.User.findById(userId);
        if (!user) {
            res.status(404).json({ success: false, data: {}, message: "User not found" });
            return;
        }
        const summary = (0, calculations_1.generatePlanSummary)({
            id: user.id,
            name: user.name,
            email: user.email,
            age: user.age,
            gender: user.gender,
            heightCm: user.heightCm,
            weightKg: user.weightKg,
            targetWeightKg: user.targetWeightKg,
            goal: user.goal,
            activityLevel: user.activityLevel,
            fitnessLevel: user.fitnessLevel,
            planType: user.planType,
            streakCount: user.streakCount,
            xpPoints: user.xpPoints,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        });
        res.status(200).json({
            success: true,
            data: {
                bmi: summary.bmi.bmi,
                bmiCategory: summary.bmi.category,
                bmr: summary.bmr,
                tdee: summary.tdee,
                calorieTarget: summary.calorieTarget,
                macros: summary.macros,
                planSummary: summary.planType,
            },
            message: "Onboarding analysis generated successfully",
        });
    }
    catch (error) {
        next(error);
    }
}
router.post("/analyze", auth_1.authenticateToken, analyzeForUser);
router.get("/analyze", auth_1.authenticateToken, analyzeForUser);
exports.default = router;
