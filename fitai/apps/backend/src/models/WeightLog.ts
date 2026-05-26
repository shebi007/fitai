import mongoose, { Schema } from "mongoose";

export interface IWeightLog {
  _id: string;
  userId: string;
  date: string;
  weightKg: number;
  bmi?: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const weightLogSchema = new Schema({
  userId: { type: String, required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  weightKg: { type: Number, required: true },
  bmi: { type: Number },
  notes: { type: String, default: "" },
}, { timestamps: true });

export const WeightLog = mongoose.models.WeightLog ?? mongoose.model("WeightLog", weightLogSchema);
