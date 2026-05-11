import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    age: { type: Number, required: true },
    gender: {
      type: String,
      required: true,
      enum: ["MALE", "FEMALE", "OTHER"],
    },
    heightCm: { type: Number, required: true },
    weightKg: { type: Number, required: true },
    targetWeightKg: { type: Number, required: true },
    goal: {
      type: String,
      required: true,
      enum: ["LOSE_WEIGHT", "GAIN_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"],
    },
    activityLevel: {
      type: String,
      required: true,
      enum: ["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "ATHLETE"],
    },
    fitnessLevel: {
      type: String,
      required: true,
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
    },
    planType: {
      type: String,
      enum: ["FREE", "PREMIUM"],
      default: "FREE",
    },
    streakCount: { type: Number, default: 0 },
    xpPoints: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const User = mongoose.models.User ?? mongoose.model("User", userSchema);
