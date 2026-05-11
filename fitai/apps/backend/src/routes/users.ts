import { NextFunction, Response, Router } from "express";
import { z } from "zod";
import { User } from "../models/User";
import { AuthenticatedRequest, authenticateToken } from "../middleware/auth";
import { toPublicUser } from "../utils/serializeUser";

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  age: z.number().int().positive().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  heightCm: z.number().positive().optional(),
  weightKg: z.number().positive().optional(),
  targetWeightKg: z.number().positive().optional(),
  goal: z.enum(["LOSE_WEIGHT", "GAIN_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"]).optional(),
  activityLevel: z
    .enum(["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "ATHLETE"])
    .optional(),
  fitnessLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  planType: z.enum(["FREE", "PREMIUM"]).optional(),
});

router.get(
  "/profile",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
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

      res.status(200).json({
        success: true,
        data: toPublicUser(user),
        message: "Profile fetched successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/profile",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, data: {}, message: "Unauthorized" });
        return;
      }

      const updates = updateProfileSchema.parse(req.body);
      const updatedUser = await User.findByIdAndUpdate(userId, updates, {
        new: true,
        runValidators: true,
      });

      if (!updatedUser) {
        res.status(404).json({ success: false, data: {}, message: "User not found" });
        return;
      }

      res.status(200).json({
        success: true,
        data: toPublicUser(updatedUser),
        message: "Profile updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
