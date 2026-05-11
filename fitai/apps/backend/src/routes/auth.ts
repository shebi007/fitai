import bcrypt from "bcryptjs";
import { NextFunction, Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "../models/User";
import { toPublicUser } from "../utils/serializeUser";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  age: z.coerce.number().int().positive(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  heightCm: z.coerce.number().positive(),
  weightKg: z.coerce.number().positive(),
  targetWeightKg: z.coerce.number().positive(),
  goal: z.enum(["LOSE_WEIGHT", "GAIN_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"]),
  activityLevel: z.enum(["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "ATHLETE"]),
  fitnessLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  planType: z.enum(["FREE", "PREMIUM"]).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const checkEmailSchema = z.object({
  email: z.string().email(),
});

const signToken = (userId: string): string => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET is missing");
  }
  return jwt.sign({ userId }, jwtSecret, { expiresIn: "7d" });
};

router.post(
  "/check-email",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email } = checkEmailSchema.parse(req.body);
      const normalized = email.toLowerCase().trim();
      const existing = await User.findOne({ email: normalized });
      res.status(200).json({
        success: true,
        data: { available: !existing },
        message: existing ? "Email is already registered" : "Email is available",
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/register",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = registerSchema.parse(req.body);
      const passwordHash = await bcrypt.hash(payload.password, 12);

      const user = await User.create({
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
      const safeUser = toPublicUser(user);

      res.status(201).json({
        success: true,
        data: { token, user: safeUser },
        message: "User registered successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/login",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = loginSchema.parse(req.body);
      const user = await User.findOne({ email: payload.email.toLowerCase() });

      if (!user) {
        res.status(401).json({
          success: false,
          data: {},
          message: "Invalid email or password",
        });
        return;
      }

      const isValidPassword = await bcrypt.compare(payload.password, user.passwordHash);
      if (!isValidPassword) {
        res.status(401).json({
          success: false,
          data: {},
          message: "Invalid email or password",
        });
        return;
      }

      const token = signToken(user.id);
      const safeUser = toPublicUser(user);

      res.status(200).json({
        success: true,
        data: { token, user: safeUser },
        message: "Login successful",
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
