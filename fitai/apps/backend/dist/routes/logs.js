"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const WeightLog_1 = require("../models/WeightLog");
const WaterLog_1 = require("../models/WaterLog");
const User_1 = require("../models/User");
const calculations_1 = require("../utils/calculations");
const router = (0, express_1.Router)();
function todayStr() {
    return new Date().toISOString().slice(0, 10);
}
// POST /api/logs/weight — log today's weight
router.post("/weight", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { weightKg, date, notes } = req.body;
        if (!weightKg || weightKg < 20 || weightKg > 500) {
            res.status(400).json({ success: false, data: {}, message: "Invalid weight value" });
            return;
        }
        const user = await User_1.User.findById(userId);
        if (!user) {
            res.status(404).json({ success: false, data: {}, message: "User not found" });
            return;
        }
        const bmiResult = (0, calculations_1.calculateBMI)(weightKg, user.heightCm);
        const logDate = date ?? todayStr();
        // Upsert for the day
        const log = await WeightLog_1.WeightLog.findOneAndUpdate({ userId, date: logDate }, { weightKg, bmi: bmiResult.bmi, notes: notes ?? "" }, { upsert: true, new: true });
        // Update user's current weight
        await User_1.User.findByIdAndUpdate(userId, { weightKg });
        res.status(200).json({ success: true, data: { log, bmiCategory: bmiResult.category }, message: "Weight logged" });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/logs/weight/history — last 30 entries
router.get("/weight/history", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const logs = await WeightLog_1.WeightLog.find({ userId }).sort({ date: -1 }).limit(30).lean();
        res.status(200).json({ success: true, data: { logs: logs.reverse() }, message: "Weight history" });
    }
    catch (error) {
        next(error);
    }
});
// POST /api/logs/water — add water intake (cumulative for day)
router.post("/water", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { amountMl } = req.body;
        if (!amountMl || amountMl < 50 || amountMl > 2000) {
            res.status(400).json({ success: false, data: {}, message: "Invalid amount (50–2000ml per log)" });
            return;
        }
        const today = todayStr();
        const existing = await WaterLog_1.WaterLog.findOne({ userId, date: today });
        let log;
        if (existing) {
            log = await WaterLog_1.WaterLog.findOneAndUpdate({ userId, date: today }, { $inc: { amountMl } }, { new: true });
        }
        else {
            log = await WaterLog_1.WaterLog.create({ userId, date: today, amountMl });
        }
        res.status(200).json({ success: true, data: { log }, message: "Water logged" });
    }
    catch (error) {
        next(error);
    }
});
// GET /api/logs/water/today
router.get("/water/today", auth_1.authenticateToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = todayStr();
        const log = await WaterLog_1.WaterLog.findOne({ userId, date: today }).lean();
        res.status(200).json({ success: true, data: { amountMl: log?.amountMl ?? 0, date: today }, message: "Today's water" });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
