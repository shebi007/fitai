import { NextFunction, Response, Router } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { WeightLog } from "../models/WeightLog";
import { WaterLog } from "../models/WaterLog";
import type { IWaterLog } from "../models/WaterLog";
import { User } from "../models/User";
import { calculateBMI } from "../utils/calculations";

const router = Router();

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// POST /api/logs/weight — log today's weight
router.post("/weight", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { weightKg, date, notes } = req.body as { weightKg: number; date?: string; notes?: string };
    if (!weightKg || weightKg < 20 || weightKg > 500) {
      res.status(400).json({ success: false, data: {}, message: "Invalid weight value" });
      return;
    }
    const user = await User.findById(userId);
    if (!user) { res.status(404).json({ success: false, data: {}, message: "User not found" }); return; }

    const bmiResult = calculateBMI(weightKg, user.heightCm);
    const logDate = date ?? todayStr();

    // Upsert for the day
    const log = await WeightLog.findOneAndUpdate(
      { userId, date: logDate },
      { weightKg, bmi: bmiResult.bmi, notes: notes ?? "" },
      { upsert: true, new: true }
    );

    // Update user's current weight
    await User.findByIdAndUpdate(userId, { weightKg });

    res.status(200).json({ success: true, data: { log, bmiCategory: bmiResult.category }, message: "Weight logged" });
  } catch (error) { next(error); }
});

// GET /api/logs/weight/history — last 30 entries
router.get("/weight/history", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const logs = await WeightLog.find({ userId }).sort({ date: -1 }).limit(30).lean();
    res.status(200).json({ success: true, data: { logs: logs.reverse() }, message: "Weight history" });
  } catch (error) { next(error); }
});

// POST /api/logs/water — add water intake (cumulative for day)
router.post("/water", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { amountMl } = req.body as { amountMl: number };
    if (!amountMl || amountMl < 50 || amountMl > 2000) {
      res.status(400).json({ success: false, data: {}, message: "Invalid amount (50–2000ml per log)" });
      return;
    }
    const today = todayStr();
    const existing = await WaterLog.findOne({ userId, date: today });
    let log;
    if (existing) {
      log = await WaterLog.findOneAndUpdate({ userId, date: today }, { $inc: { amountMl } }, { new: true });
    } else {
      log = await WaterLog.create({ userId, date: today, amountMl });
    }
    res.status(200).json({ success: true, data: { log }, message: "Water logged" });
  } catch (error) { next(error); }
});

// GET /api/logs/water/today
router.get("/water/today", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const today = todayStr();
    const log = await WaterLog.findOne({ userId, date: today }).lean() as IWaterLog | null;
    res.status(200).json({ success: true, data: { amountMl: log?.amountMl ?? 0, date: today }, message: "Today's water" });
  } catch (error) { next(error); }
});

export default router;
