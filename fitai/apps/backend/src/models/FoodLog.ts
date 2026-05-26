import mongoose, { Schema } from "mongoose";

export interface IFoodLog {
  _id: string;
  userId: string;
  date: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: Date;
  updatedAt: Date;
}

const foodLogSchema = new Schema({
  userId: { type: String, required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  mealType: { type: String, enum: ["breakfast", "lunch", "dinner", "snack"], required: true },
  foodName: { type: String, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
}, { timestamps: true });

export const FoodLog = mongoose.models.FoodLog ?? mongoose.model("FoodLog", foodLogSchema);
