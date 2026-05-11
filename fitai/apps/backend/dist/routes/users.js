"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const User_1 = require("../models/User");
const auth_1 = require("../middleware/auth");
const serializeUser_1 = require("../utils/serializeUser");
const router = (0, express_1.Router)();
const updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    age: zod_1.z.number().int().positive().optional(),
    gender: zod_1.z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
    heightCm: zod_1.z.number().positive().optional(),
    weightKg: zod_1.z.number().positive().optional(),
    targetWeightKg: zod_1.z.number().positive().optional(),
    goal: zod_1.z.enum(["LOSE_WEIGHT", "GAIN_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"]).optional(),
    activityLevel: zod_1.z
        .enum(["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "ATHLETE"])
        .optional(),
    fitnessLevel: zod_1.z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
    planType: zod_1.z.enum(["FREE", "PREMIUM"]).optional(),
});
router.get("/profile", auth_1.authenticateToken, async (req, res, next) => {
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
        res.status(200).json({
            success: true,
            data: (0, serializeUser_1.toPublicUser)(user),
            message: "Profile fetched successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
router.put("/profile", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, data: {}, message: "Unauthorized" });
            return;
        }
        const updates = updateProfileSchema.parse(req.body);
        const updatedUser = await User_1.User.findByIdAndUpdate(userId, updates, {
            new: true,
            runValidators: true,
        });
        if (!updatedUser) {
            res.status(404).json({ success: false, data: {}, message: "User not found" });
            return;
        }
        res.status(200).json({
            success: true,
            data: (0, serializeUser_1.toPublicUser)(updatedUser),
            message: "Profile updated successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
