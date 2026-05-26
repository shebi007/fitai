import { NextFunction, Response, Router } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { FoodLog } from "../models/FoodLog";
import { User } from "../models/User";
import { generatePlanSummary } from "../utils/calculations";
import type { ActivityLevelInput, GenderInput, GoalInput } from "../utils/calculations";

const router = Router();

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

interface Meal {
  id: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  time: string;
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  tags: string[];
  ingredients: string[];
  instructions: string;
  isHalal: boolean;
}

// Meal database with Pakistani/Halal options
const MEAL_DB: Record<string, Meal[][]> = {
  breakfast: [
    [
      { id: "b1", mealType: "breakfast", time: "7:00 AM", name: "Oatmeal with Boiled Eggs", description: "Steel-cut oats with honey, topped with almonds. 2 boiled eggs on the side.", calories: 380, protein: 22, carbs: 45, fat: 12, tags: ["Halal", "High Protein", "Fiber"], ingredients: ["½ cup oats", "1 tsp honey", "10 almonds", "2 eggs"], instructions: "Cook oats in water 5 min. Boil eggs 8 min. Serve together.", isHalal: true },
    ],
    [
      { id: "b2", mealType: "breakfast", time: "7:00 AM", name: "Paratha with Dahi & Eggs", description: "1 whole wheat paratha with low-fat dahi and 2 scrambled eggs. Desi style.", calories: 420, protein: 20, carbs: 42, fat: 18, tags: ["Halal", "Desi", "High Protein"], ingredients: ["1 whole wheat paratha", "½ cup dahi", "2 eggs", "Spices"], instructions: "Make paratha on tawa. Scramble eggs. Serve with dahi.", isHalal: true },
    ],
    [
      { id: "b3", mealType: "breakfast", time: "7:00 AM", name: "Protein Smoothie", description: "Banana, milk, peanut butter, and honey blended smooth.", calories: 360, protein: 18, carbs: 48, fat: 11, tags: ["Halal", "Quick", "High Protein"], ingredients: ["1 banana", "1 cup milk", "2 tbsp peanut butter", "1 tsp honey"], instructions: "Blend all ingredients until smooth.", isHalal: true },
    ],
    [
      { id: "b4", mealType: "breakfast", time: "7:00 AM", name: "Anda Bread Toast", description: "2 egg omelette with whole wheat toast. Classic Pakistani breakfast.", calories: 350, protein: 18, carbs: 38, fat: 13, tags: ["Halal", "Quick", "Desi"], ingredients: ["2 eggs", "2 slices whole wheat bread", "1 tsp oil", "Chilli, salt"], instructions: "Make omelette. Toast bread. Serve hot.", isHalal: true },
    ],
  ],
  snack_morning: [
    [{ id: "s1", mealType: "snack", time: "10:00 AM", name: "Apple + Almonds", description: "Fresh apple with a handful of raw almonds.", calories: 200, protein: 5, carbs: 28, fat: 10, tags: ["Halal", "High Fiber", "Natural"], ingredients: ["1 medium apple", "15 almonds"], instructions: "Wash apple. Eat with almonds.", isHalal: true }],
    [{ id: "s2", mealType: "snack", time: "10:00 AM", name: "Greek Yogurt", description: "Plain Greek yogurt with a drizzle of honey.", calories: 180, protein: 12, carbs: 20, fat: 5, tags: ["Halal", "High Protein"], ingredients: ["1 cup Greek yogurt", "1 tsp honey"], instructions: "Mix honey into yogurt.", isHalal: true }],
    [{ id: "s3", mealType: "snack", time: "10:00 AM", name: "Banana + Peanut Butter", description: "Sliced banana with peanut butter dip.", calories: 220, protein: 7, carbs: 32, fat: 9, tags: ["Halal", "Energy Boost"], ingredients: ["1 banana", "1 tbsp peanut butter"], instructions: "Slice banana and dip in peanut butter.", isHalal: true }],
  ],
  lunch: [
    [
      { id: "l1", mealType: "lunch", time: "1:00 PM", name: "Grilled Chicken + Brown Rice + Salad", description: "150g grilled chicken breast with brown rice and fresh salad. Desi spices allowed.", calories: 550, protein: 40, carbs: 55, fat: 14, tags: ["Halal", "High Protein", "Lean"], ingredients: ["150g chicken breast", "¾ cup brown rice", "Salad veggies", "Desi spices", "1 tsp oil"], instructions: "Marinate chicken with spices. Grill 6 min per side. Cook rice. Assemble.", isHalal: true },
    ],
    [
      { id: "l2", mealType: "lunch", time: "1:00 PM", name: "Dal Chawal", description: "Masoor dal with basmati rice. Comfort food that fits your macros.", calories: 500, protein: 22, carbs: 75, fat: 8, tags: ["Halal", "Desi", "Vegetarian"], ingredients: ["½ cup masoor dal", "¾ cup rice", "Tomatoes, onion", "Desi spices", "1 tsp ghee"], instructions: "Cook dal with spices. Prepare chawal. Serve together.", isHalal: true },
    ],
    [
      { id: "l3", mealType: "lunch", time: "1:00 PM", name: "Chicken Karahi (Light) + Roti", description: "Light chicken karahi with 1 roti. Made with less oil.", calories: 480, protein: 35, carbs: 40, fat: 16, tags: ["Halal", "Desi", "High Protein"], ingredients: ["150g chicken", "1 roti", "Tomatoes", "Spices", "1 tbsp oil"], instructions: "Cook chicken in tomatoes with spices. Serve with roti.", isHalal: true },
    ],
    [
      { id: "l4", mealType: "lunch", time: "1:00 PM", name: "Tuna Salad Wrap", description: "Canned tuna with veggies in a whole wheat wrap.", calories: 420, protein: 35, carbs: 38, fat: 12, tags: ["Halal", "High Protein", "Quick"], ingredients: ["1 can tuna", "1 whole wheat wrap", "Lettuce, tomato", "1 tbsp mayo (light)", "Lemon"], instructions: "Mix tuna with veggies. Wrap in tortilla.", isHalal: true },
    ],
  ],
  snack_evening: [
    [{ id: "se1", mealType: "snack", time: "4:00 PM", name: "Dahi with Cucumber", description: "Plain yogurt with cucumber slices and a pinch of salt.", calories: 180, protein: 12, carbs: 16, fat: 5, tags: ["Halal", "Desi", "Low Calorie"], ingredients: ["1 cup dahi", "½ cucumber", "Salt, zeera"], instructions: "Slice cucumber. Mix with dahi.", isHalal: true }],
    [{ id: "se2", mealType: "snack", time: "4:00 PM", name: "Roasted Chana", description: "Roasted chickpeas with chat masala — high protein Desi snack.", calories: 200, protein: 10, carbs: 30, fat: 4, tags: ["Halal", "Desi", "High Fiber"], ingredients: ["½ cup roasted chana", "Chat masala", "Lemon"], instructions: "Toss chana with masala and lemon.", isHalal: true }],
    [{ id: "se3", mealType: "snack", time: "4:00 PM", name: "Fruit Chaat", description: "Mixed fruits with chat masala — refreshing and nutritious.", calories: 190, protein: 3, carbs: 40, fat: 2, tags: ["Halal", "Desi", "Natural"], ingredients: ["1 apple", "1 banana", "Pomegranate seeds", "Chat masala"], instructions: "Chop fruits. Toss with masala.", isHalal: true }],
  ],
  dinner: [
    [
      { id: "d1", mealType: "dinner", time: "7:30 PM", name: "Dal + Roti + Sabzi + Chicken", description: "Wholesome Pakistani dinner — dal, sabzi, one chicken piece, 2 rotis.", calories: 450, protein: 30, carbs: 52, fat: 12, tags: ["Halal", "Desi", "Balanced"], ingredients: ["½ cup dal", "2 rotis", "Sabzi (any)", "1 chicken piece", "Minimal oil"], instructions: "Standard desi cooking — less oil, more spices.", isHalal: true },
    ],
    [
      { id: "d2", mealType: "dinner", time: "7:30 PM", name: "Baked Fish + Vegetables", description: "Baked tilapia with roasted vegetables. Light and nutritious.", calories: 380, protein: 35, carbs: 20, fat: 14, tags: ["Halal", "High Protein", "Low Carb"], ingredients: ["150g tilapia fillet", "Mixed veggies", "Olive oil", "Lemon", "Spices"], instructions: "Marinate fish. Bake at 200°C for 20 min. Roast veggies alongside.", isHalal: true },
    ],
    [
      { id: "d3", mealType: "dinner", time: "7:30 PM", name: "Chicken Soup + Bread", description: "Nourishing chicken soup with whole grain bread.", calories: 400, protein: 32, carbs: 42, fat: 10, tags: ["Halal", "Comfort Food", "High Protein"], ingredients: ["150g chicken", "Vegetables", "1 slice bread", "Chicken stock"], instructions: "Boil chicken with veggies. Season. Serve with bread.", isHalal: true },
    ],
    [
      { id: "d4", mealType: "dinner", time: "7:30 PM", name: "Lentil Soup + Roti", description: "Hearty lentil soup (shorba) with 1 roti.", calories: 360, protein: 18, carbs: 55, fat: 8, tags: ["Halal", "Vegetarian", "Desi"], ingredients: ["½ cup lentils", "1 roti", "Tomatoes, onion", "Spices", "1 tsp oil"], instructions: "Cook lentils with spices. Serve with roti.", isHalal: true },
    ],
  ],
};

function generateDailyPlan(_calorieTarget: number, _goal: string): Meal[] {
  // Pick options using date-based seeding for consistency within a day
  const seed = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const idx = (arr: unknown[][]) => Number(seed) % arr.length;

  const breakfast = MEAL_DB.breakfast[idx(MEAL_DB.breakfast)][0];
  const morningSnack = MEAL_DB.snack_morning[idx(MEAL_DB.snack_morning)][0];
  const lunch = MEAL_DB.lunch[idx(MEAL_DB.lunch)][0];
  const eveningSnack = MEAL_DB.snack_evening[idx(MEAL_DB.snack_evening)][0];
  const dinner = MEAL_DB.dinner[idx(MEAL_DB.dinner)][0];

  return [breakfast, morningSnack, lunch, eveningSnack, dinner];
}

// GET /api/diet/plan — get today's meal plan
router.get("/plan", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const user = await User.findById(userId);
    if (!user) { res.status(404).json({ success: false, data: {}, message: "User not found" }); return; }

    const summary = generatePlanSummary({
      id: user.id, name: user.name, email: user.email,
      age: user.age, gender: user.gender as GenderInput,
      heightCm: user.heightCm, weightKg: user.weightKg,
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

    const meals = generateDailyPlan(summary.calorieTarget, user.goal);
    const totalCals = meals.reduce((sum, m) => sum + m.calories, 0);
    const totalProtein = meals.reduce((sum, m) => sum + m.protein, 0);
    const totalCarbs = meals.reduce((sum, m) => sum + m.carbs, 0);
    const totalFat = meals.reduce((sum, m) => sum + m.fat, 0);

    // Get today's food logs
    const today = todayStr();
    const foodLogs = await FoodLog.find({ userId, date: today }).lean();
    const loggedCalories = foodLogs.reduce((sum, l) => sum + l.calories, 0);

    res.status(200).json({
      success: true,
      data: {
        meals,
        summary: { totalCals, totalProtein, totalCarbs, totalFat },
        calorieTarget: Math.round(summary.calorieTarget),
        loggedCalories,
        date: today,
      },
      message: "Daily meal plan",
    });
  } catch (error) { next(error); }
});

// POST /api/diet/swap-meal — swap a meal (returns different meal of same type)
router.post("/swap-meal", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { mealId, mealType } = req.body as { mealId: string; mealType: string };
    const pool = MEAL_DB[mealType as keyof typeof MEAL_DB] ?? MEAL_DB.lunch;
    const available = pool.map(a => a[0]).filter(m => m.id !== mealId);
    const swapped = available[Math.floor(Math.random() * available.length)] ?? pool[0][0];
    res.status(200).json({ success: true, data: { meal: swapped }, message: "Meal swapped" });
  } catch (error) { next(error); }
});

// POST /api/diet/log — log a food item
router.post("/log", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { mealType, foodName, calories, protein, carbs, fat } = req.body as {
      mealType: string; foodName: string; calories: number; protein?: number; carbs?: number; fat?: number;
    };
    const today = todayStr();
    const log = await FoodLog.create({ userId, date: today, mealType, foodName, calories, protein: protein ?? 0, carbs: carbs ?? 0, fat: fat ?? 0 });
    res.status(201).json({ success: true, data: { log }, message: "Food logged" });
  } catch (error) { next(error); }
});

export default router;
