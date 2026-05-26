import mongoose, { Schema } from "mongoose";

export interface IWorkoutSession {
  _id: string;
  userId: string;
  date: string;
  workoutType: string;
  durationMin: number;
  completed: boolean;
  xpEarned: number;
  exercises: Array<{ name: string; sets: number; repsOrDuration: string; done: boolean }>;
  createdAt: Date;
  updatedAt: Date;
}

const workoutSessionSchema = new Schema({
  userId: { type: String, required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  workoutType: { type: String, required: true }, // e.g. "Full Body HIIT"
  durationMin: { type: Number, required: true },
  completed: { type: Boolean, default: false },
  xpEarned: { type: Number, default: 30 },
  exercises: [{ name: String, sets: Number, repsOrDuration: String, done: Boolean }],
}, { timestamps: true });

export const WorkoutSession = mongoose.models.WorkoutSession ?? mongoose.model("WorkoutSession", workoutSessionSchema);
