export type BmiCategory = "Underweight" | "Normal" | "Overweight" | "Obese";

export type GenderInput = "MALE" | "FEMALE" | "OTHER";
export type ActivityLevelInput =
  | "SEDENTARY"
  | "LIGHT"
  | "MODERATE"
  | "ACTIVE"
  | "ATHLETE";
export type GoalInput =
  | "LOSE_WEIGHT"
  | "GAIN_WEIGHT"
  | "BUILD_MUSCLE"
  | "MAINTAIN";

export interface BmiResult {
  bmi: number;
  category: BmiCategory;
}

export interface MacroResult {
  protein: number;
  carbs: number;
  fat: number;
  water: number;
}

export interface PlanSummaryInput {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: GenderInput;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: GoalInput;
  activityLevel: ActivityLevelInput;
  fitnessLevel: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  planType: "FREE" | "PREMIUM";
  streakCount: number;
  xpPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlanSummaryResult {
  bmi: BmiResult;
  bmr: number;
  tdee: number;
  calorieTarget: number;
  macros: MacroResult;
  planType: string;
}

/**
 * Calculates BMI (Body Mass Index) and maps it to a category.
 */
export function calculateBMI(weightKg: number, heightCm: number): BmiResult {
  const heightM = heightCm / 100;
  const bmiRaw = weightKg / (heightM ** 2);
  const bmi = Number(bmiRaw.toFixed(2));

  let category: BmiCategory;
  if (bmi < 18.5) {
    category = "Underweight";
  } else if (bmi < 25) {
    category = "Normal";
  } else if (bmi < 30) {
    category = "Overweight";
  } else {
    category = "Obese";
  }

  return { bmi, category };
}

/**
 * Calculates BMR (Basal Metabolic Rate) using Mifflin-St Jeor equation.
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: string
): number {
  const normalizedGender = gender.toUpperCase();

  if (normalizedGender === "FEMALE") {
    return (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;
  }

  return (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5;
}

/**
 * Calculates TDEE by applying activity multiplier to BMR.
 */
export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multipliers: Record<ActivityLevelInput, number> = {
    SEDENTARY: 1.2,
    LIGHT: 1.375,
    MODERATE: 1.55,
    ACTIVE: 1.725,
    ATHLETE: 1.9,
  };

  const key = activityLevel.toUpperCase() as ActivityLevelInput;
  const multiplier = multipliers[key] ?? multipliers.SEDENTARY;
  return Number((bmr * multiplier).toFixed(2));
}

/**
 * Calculates daily calorie target based on user's goal.
 */
export function calculateCalorieTarget(tdee: number, goal: string): number {
  const normalizedGoal = goal.toUpperCase();

  switch (normalizedGoal) {
    case "LOSE_WEIGHT":
      return Number((tdee - 500).toFixed(2));
    case "GAIN_WEIGHT":
      return Number((tdee + 300).toFixed(2));
    case "BUILD_MUSCLE":
      return Number((tdee + 250).toFixed(2));
    case "MAINTAIN":
    default:
      return Number(tdee.toFixed(2));
  }
}

/**
 * Calculates protein, carbs, fat, and water targets from body weight and calories.
 */
export function calculateMacros(
  weightKg: number,
  calorieTarget: number
): MacroResult {
  const protein = Number((weightKg * 2.0).toFixed(2));
  const carbs = Number(((calorieTarget * 0.5) / 4).toFixed(2));
  const fat = Number(((calorieTarget * 0.25) / 9).toFixed(2));
  const water = Math.round(weightKg * 35);

  return { protein, carbs, fat, water };
}

/**
 * Generates a personalized plan summary from user profile inputs.
 */
export function generatePlanSummary(userData: PlanSummaryInput): PlanSummaryResult {
  const bmi = calculateBMI(userData.weightKg, userData.heightCm);
  const bmr = Number(
    calculateBMR(
      userData.weightKg,
      userData.heightCm,
      userData.age,
      userData.gender
    ).toFixed(2)
  );
  const tdee = calculateTDEE(bmr, userData.activityLevel);
  const calorieTarget = calculateCalorieTarget(tdee, userData.goal);
  const macros = calculateMacros(userData.weightKg, calorieTarget);

  const goalToPlanType: Record<GoalInput, string> = {
    LOSE_WEIGHT: "Weight Loss Plan",
    GAIN_WEIGHT: "Weight Gain Plan",
    BUILD_MUSCLE: "Muscle Building Plan",
    MAINTAIN: "Maintenance Plan",
  };

  return {
    bmi,
    bmr,
    tdee,
    calorieTarget,
    macros,
    planType: goalToPlanType[userData.goal],
  };
}
