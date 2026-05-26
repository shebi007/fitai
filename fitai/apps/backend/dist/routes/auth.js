"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const User_1 = require("../models/User");
const serializeUser_1 = require("../utils/serializeUser");
const router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    age: zod_1.z.coerce.number().int().positive(),
    gender: zod_1.z.enum(["MALE", "FEMALE", "OTHER"]),
    heightCm: zod_1.z.coerce.number().positive(),
    weightKg: zod_1.z.coerce.number().positive(),
    targetWeightKg: zod_1.z.coerce.number().positive(),
    goal: zod_1.z.enum(["LOSE_WEIGHT", "GAIN_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"]),
    activityLevel: zod_1.z.enum(["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "ATHLETE"]),
    fitnessLevel: zod_1.z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
    planType: zod_1.z.enum(["FREE", "PREMIUM"]).optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
});
const checkEmailSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
});
const signToken = (userId) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is missing");
    }
    return jsonwebtoken_1.default.sign({ userId }, jwtSecret, { expiresIn: "7d" });
};
router.post("/check-email", async (req, res, next) => {
    try {
        const { email } = checkEmailSchema.parse(req.body);
        const normalized = email.toLowerCase().trim();
        const existing = await User_1.User.findOne({ email: normalized });
        res.status(200).json({
            success: true,
            data: { available: !existing },
            message: existing ? "Email is already registered" : "Email is available",
        });
    }
    catch (error) {
        next(error);
    }
});
router.post("/register", async (req, res, next) => {
    try {
        const payload = registerSchema.parse(req.body);
        const passwordHash = await bcryptjs_1.default.hash(payload.password, 12);
        const user = await User_1.User.create({
            name: payload.name,
            email: payload.email,
            passwordHash,
            age: payload.age,
            gender: payload.gender,
            heightCm: payload.heightCm,
            weightKg: payload.weightKg,
            targetWeightKg: payload.targetWeightKg,
            goal: payload.goal,
            activityLevel: payload.activityLevel,
            fitnessLevel: payload.fitnessLevel,
            planType: payload.planType,
        });
        const token = signToken(user.id);
        const safeUser = (0, serializeUser_1.toPublicUser)(user);
        res.status(201).json({
            success: true,
            data: { token, user: safeUser },
            message: "User registered successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
router.post("/login", async (req, res, next) => {
    try {
        const payload = loginSchema.parse(req.body);
        const user = await User_1.User.findOne({ email: payload.email.toLowerCase() });
        if (!user) {
            res.status(401).json({
                success: false,
                data: {},
                message: "Invalid email or password",
            });
            return;
        }
        const isValidPassword = await bcryptjs_1.default.compare(payload.password, user.passwordHash);
        if (!isValidPassword) {
            res.status(401).json({
                success: false,
                data: {},
                message: "Invalid email or password",
            });
            return;
        }
        const token = signToken(user.id);
        const safeUser = (0, serializeUser_1.toPublicUser)(user);
        res.status(200).json({
            success: true,
            data: { token, user: safeUser },
            message: "Login successful",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
