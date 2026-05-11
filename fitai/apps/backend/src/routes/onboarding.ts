import { NextFunction, Response, Router } from "express";
import { User } from "../models/User";
import { AuthenticatedRequest, authenticateToken } from "../middleware/auth";
import { generatePlanSummary } from "../utils/calculations";
import type { ActivityLevelInput, GenderInput, GoalInput } from "../utils/calculations";

const router = Router();

async function analyzeForUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, data: {}, message: "Unauthorized" });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ success: false, data: {}, message: "User not found" });
      return;
    }

    const summary = generatePlanSummary({
      id: user.id,
      name: user.name,
      email: user.email,
      age: user.age,
      gender: user.gender as GenderInput,
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      targetWeightKg: user.targetWeightKg,
      goal: user.goal as GoalInput,
      activityLevel: user.activityLevel as ActivityLevelInput,
      fitnessLevel: user.fitnessLevel as "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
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
  } catch (error) {
    next(error);
  }
}

router.post("/analyze", authenticateToken, analyzeForUser);
router.get("/analyze", authenticateToken, analyzeForUser);

export default router;
