import mongoose, { Schema } from "mongoose";

export interface IWaterLog {
  _id: string;
  userId: string;
  date: string;
  amountMl: number;
  createdAt: Date;
  updatedAt: Date;
}

const waterLogSchema = new Schema({
  userId: { type: String, required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  amountMl: { type: Number, required: true }, // cumulative daily total
}, { timestamps: true });

export const WaterLog = mongoose.models.WaterLog ?? mongoose.model("WaterLog", waterLogSchema);
