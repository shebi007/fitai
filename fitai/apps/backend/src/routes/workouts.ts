import { NextFunction, Response, Router } from "express";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { WorkoutSession } from "../models/WorkoutSession";
import type { IWorkoutSession } from "../models/WorkoutSession";
import { User } from "../models/User";

const router = Router();

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// ─── Inline Exercise Database ──────────────────────────────────────────
interface Exercise {
  name: string;
  muscleGroup: string[];
  equipment: string;
  difficulty: string;
  sets: number;
  repsRange: string;
  restSeconds: number;
  instructions: string[];
  caloriesPerSet: number;
}

const EXERCISES: Record<string, Exercise[]> = {
  cardio: [
    { name: "Jumping Jacks", muscleGroup: ["full body"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "30 reps", restSeconds: 30, instructions: ["Stand with feet together", "Jump spreading legs and raising arms", "Jump back to start"], caloriesPerSet: 12 },
    { name: "High Knees", muscleGroup: ["core", "legs"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "30 seconds", restSeconds: 30, instructions: ["Run in place lifting knees to waist level", "Pump arms in sync"], caloriesPerSet: 15 },
    { name: "Burpees", muscleGroup: ["full body"], equipment: "none", difficulty: "intermediate", sets: 3, repsRange: "10 reps", restSeconds: 60, instructions: ["Stand, drop to push-up", "Do a push-up", "Jump feet forward", "Jump up with arms overhead"], caloriesPerSet: 20 },
    { name: "Mountain Climbers", muscleGroup: ["core", "shoulders"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "20 each leg", restSeconds: 30, instructions: ["Start in plank position", "Drive one knee to chest", "Alternate legs quickly"], caloriesPerSet: 14 },
    { name: "Jump Rope (shadow)", muscleGroup: ["legs", "cardio"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "60 seconds", restSeconds: 30, instructions: ["Mimic jumping rope motion", "Stay on balls of feet", "Keep rhythm"], caloriesPerSet: 18 },
    { name: "Box Step-Ups", muscleGroup: ["legs", "glutes"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "15 each leg", restSeconds: 45, instructions: ["Step up onto a sturdy surface", "Drive through heel", "Step back down controlled"], caloriesPerSet: 10 },
  ],
  hiit: [
    { name: "Squat Jumps", muscleGroup: ["quads", "glutes"], equipment: "none", difficulty: "intermediate", sets: 4, repsRange: "12 reps", restSeconds: 45, instructions: ["Squat down to 90°", "Explode up jumping", "Land softly and repeat"], caloriesPerSet: 18 },
    { name: "Plank Hold", muscleGroup: ["core"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "45 seconds", restSeconds: 30, instructions: ["Forearms on ground", "Body straight", "Hold position"], caloriesPerSet: 8 },
    { name: "Push-up to T-Rotation", muscleGroup: ["chest", "core"], equipment: "none", difficulty: "intermediate", sets: 3, repsRange: "8 each side", restSeconds: 45, instructions: ["Do a push-up", "Rotate body opening one arm to sky", "Alternate sides"], caloriesPerSet: 15 },
    { name: "Lateral Lunges", muscleGroup: ["inner thigh", "quads"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "12 each side", restSeconds: 40, instructions: ["Step wide to one side", "Bend the stepping knee", "Push back to center"], caloriesPerSet: 11 },
  ],
  strength_upper: [
    { name: "Push-ups", muscleGroup: ["chest", "triceps", "shoulders"], equipment: "none", difficulty: "beginner", sets: 4, repsRange: "12–15 reps", restSeconds: 60, instructions: ["Hands shoulder-width apart", "Lower chest to floor", "Push back up"], caloriesPerSet: 10 },
    { name: "Wide Push-ups", muscleGroup: ["chest"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "10–12 reps", restSeconds: 60, instructions: ["Hands wider than shoulders", "Lower chest to floor", "Press back"], caloriesPerSet: 10 },
    { name: "Tricep Dips (chair)", muscleGroup: ["triceps"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "12 reps", restSeconds: 45, instructions: ["Hands on chair behind you", "Lower body bending elbows", "Press back up"], caloriesPerSet: 9 },
    { name: "Diamond Push-ups", muscleGroup: ["triceps", "chest"], equipment: "none", difficulty: "intermediate", sets: 3, repsRange: "8–10 reps", restSeconds: 60, instructions: ["Form diamond shape with hands", "Lower chest toward hands", "Press back up"], caloriesPerSet: 11 },
    { name: "Pike Push-ups", muscleGroup: ["shoulders"], equipment: "none", difficulty: "intermediate", sets: 3, repsRange: "10 reps", restSeconds: 60, instructions: ["Form inverted V with body", "Lower head toward ground", "Push back up"], caloriesPerSet: 12 },
    { name: "Dumbbell Shoulder Press", muscleGroup: ["shoulders", "triceps"], equipment: "dumbbells", difficulty: "beginner", sets: 3, repsRange: "10–12 reps", restSeconds: 60, instructions: ["Hold dumbbells at shoulders", "Press overhead until arms extend", "Lower slowly"], caloriesPerSet: 10 },
    { name: "Dumbbell Bicep Curls", muscleGroup: ["biceps"], equipment: "dumbbells", difficulty: "beginner", sets: 3, repsRange: "12 reps", restSeconds: 45, instructions: ["Hold dumbbells at sides", "Curl up squeezing biceps", "Lower controlled"], caloriesPerSet: 8 },
    { name: "Dumbbell Rows", muscleGroup: ["back", "biceps"], equipment: "dumbbells", difficulty: "beginner", sets: 3, repsRange: "10 each arm", restSeconds: 45, instructions: ["Hinge at hips", "Pull dumbbell to hip", "Squeeze back at top"], caloriesPerSet: 10 },
  ],
  strength_lower: [
    { name: "Bodyweight Squats", muscleGroup: ["quads", "glutes"], equipment: "none", difficulty: "beginner", sets: 4, repsRange: "15–20 reps", restSeconds: 60, instructions: ["Feet shoulder-width", "Lower hips to 90°", "Drive through heels up"], caloriesPerSet: 12 },
    { name: "Reverse Lunges", muscleGroup: ["quads", "glutes"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "12 each leg", restSeconds: 45, instructions: ["Step one foot back", "Lower back knee to floor", "Push front foot to stand"], caloriesPerSet: 11 },
    { name: "Glute Bridges", muscleGroup: ["glutes", "hamstrings"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "15 reps", restSeconds: 30, instructions: ["Lie on back, knees bent", "Drive hips up squeezing glutes", "Lower slow"], caloriesPerSet: 9 },
    { name: "Calf Raises", muscleGroup: ["calves"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "20 reps", restSeconds: 30, instructions: ["Stand on balls of feet", "Rise up on toes", "Lower slowly"], caloriesPerSet: 6 },
    { name: "Wall Sit", muscleGroup: ["quads", "glutes"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "45 seconds", restSeconds: 60, instructions: ["Back flat against wall", "Lower to 90° knee angle", "Hold position"], caloriesPerSet: 10 },
    { name: "Single Leg Glute Bridge", muscleGroup: ["glutes"], equipment: "none", difficulty: "intermediate", sets: 3, repsRange: "12 each leg", restSeconds: 45, instructions: ["Lie on back", "Extend one leg", "Bridge up with other leg"], caloriesPerSet: 10 },
    { name: "Dumbbell Goblet Squat", muscleGroup: ["quads", "glutes", "core"], equipment: "dumbbells", difficulty: "beginner", sets: 3, repsRange: "12 reps", restSeconds: 60, instructions: ["Hold dumbbell at chest", "Squat deep", "Stand driving through heels"], caloriesPerSet: 14 },
  ],
  full_body: [
    { name: "Bear Crawl", muscleGroup: ["full body", "core"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "10 meters forward/back", restSeconds: 45, instructions: ["On hands and feet, knees slightly off floor", "Move right hand and left foot forward", "Alternate sides"], caloriesPerSet: 14 },
    { name: "Inchworm", muscleGroup: ["hamstrings", "core", "shoulders"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "8 reps", restSeconds: 30, instructions: ["Hinge at hips to floor", "Walk hands to plank", "Do a push-up", "Walk feet to hands", "Stand up"], caloriesPerSet: 12 },
    { name: "Plank to Downdog", muscleGroup: ["core", "shoulders", "hamstrings"], equipment: "none", difficulty: "beginner", sets: 3, repsRange: "10 reps", restSeconds: 30, instructions: ["Start in plank", "Push hips up to downward dog", "Return to plank"], caloriesPerSet: 10 },
  ],
  recovery: [
    { name: "Cat-Cow Stretch", muscleGroup: ["spine"], equipment: "none", difficulty: "beginner", sets: 1, repsRange: "10 slow reps", restSeconds: 0, instructions: ["On hands and knees", "Arch back up (cat)", "Drop belly down (cow)"], caloriesPerSet: 3 },
    { name: "Child's Pose", muscleGroup: ["back", "hips"], equipment: "none", difficulty: "beginner", sets: 1, repsRange: "60 seconds", restSeconds: 0, instructions: ["Kneel and sit back on heels", "Stretch arms forward on floor", "Breathe deeply"], caloriesPerSet: 2 },
    { name: "Hip Flexor Stretch", muscleGroup: ["hip flexors"], equipment: "none", difficulty: "beginner", sets: 1, repsRange: "30 seconds each side", restSeconds: 0, instructions: ["Lunge forward", "Lower back knee to floor", "Lean hips forward gently"], caloriesPerSet: 2 },
    { name: "Hamstring Stretch", muscleGroup: ["hamstrings"], equipment: "none", difficulty: "beginner", sets: 1, repsRange: "30 seconds each leg", restSeconds: 0, instructions: ["Sit on floor", "Extend one leg", "Reach toward toes"], caloriesPerSet: 2 },
    { name: "Light Walk", muscleGroup: ["full body"], equipment: "none", difficulty: "beginner", sets: 1, repsRange: "20 minutes", restSeconds: 0, instructions: ["Walk at easy comfortable pace", "Focus on breathing and posture"], caloriesPerSet: 60 },
  ],
};

// ─── Plan Generation Logic ──────────────────────────────────────────────
interface DayPlan {
  day: string;
  dayName: string;
  workoutType: string;
  focus: string;
  durationMin: number;
  exercises: Exercise[];
  isRest: boolean;
}

function generateWeeklyPlan(goal: string, fitnessLevel: string): DayPlan[] {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const plans: DayPlan[] = [];

  // Plan templates by goal
  const templates: Record<string, Array<{ type: string; focus: string; duration: number; exerciseKeys: string[]; rest?: boolean }>> = {
    LOSE_WEIGHT: [
      { type: "Full Body HIIT", focus: "Fat Burn", duration: 30, exerciseKeys: ["hiit", "cardio"] },
      { type: "Active Recovery", focus: "Recovery", duration: 20, exerciseKeys: ["recovery"], rest: true },
      { type: "Cardio Blast", focus: "Endurance", duration: 35, exerciseKeys: ["cardio"] },
      { type: "Strength Lower", focus: "Legs & Glutes", duration: 30, exerciseKeys: ["strength_lower"] },
      { type: "Strength Upper", focus: "Arms & Chest", duration: 30, exerciseKeys: ["strength_upper"] },
      { type: "HIIT Cardio", focus: "Maximum Burn", duration: 25, exerciseKeys: ["hiit", "cardio"] },
      { type: "Rest Day", focus: "Full Rest", duration: 0, exerciseKeys: [], rest: true },
    ],
    GAIN_WEIGHT: [
      { type: "Upper Body Strength", focus: "Chest & Arms", duration: 45, exerciseKeys: ["strength_upper"] },
      { type: "Lower Body Strength", focus: "Legs & Glutes", duration: 45, exerciseKeys: ["strength_lower"] },
      { type: "Active Recovery", focus: "Recovery", duration: 20, exerciseKeys: ["recovery"], rest: true },
      { type: "Upper Body Strength", focus: "Back & Shoulders", duration: 45, exerciseKeys: ["strength_upper"] },
      { type: "Lower Body Strength", focus: "Quads & Hamstrings", duration: 40, exerciseKeys: ["strength_lower"] },
      { type: "Full Body Power", focus: "Compound Lifts", duration: 50, exerciseKeys: ["full_body", "strength_upper", "strength_lower"] },
      { type: "Rest Day", focus: "Full Rest", duration: 0, exerciseKeys: [], rest: true },
    ],
    BUILD_MUSCLE: [
      { type: "Push Day", focus: "Chest, Shoulders, Triceps", duration: 50, exerciseKeys: ["strength_upper"] },
      { type: "Pull Day", focus: "Back & Biceps", duration: 50, exerciseKeys: ["strength_upper"] },
      { type: "Leg Day", focus: "Quads, Hamstrings, Glutes", duration: 50, exerciseKeys: ["strength_lower"] },
      { type: "Active Recovery", focus: "Recovery", duration: 20, exerciseKeys: ["recovery"], rest: true },
      { type: "Push Day", focus: "Chest, Shoulders, Triceps", duration: 50, exerciseKeys: ["strength_upper"] },
      { type: "Pull Day", focus: "Back & Biceps", duration: 50, exerciseKeys: ["strength_upper"] },
      { type: "Leg Day", focus: "Quads, Hamstrings, Glutes", duration: 50, exerciseKeys: ["strength_lower"] },
    ],
    MAINTAIN: [
      { type: "Full Body Workout", focus: "Balanced Training", duration: 40, exerciseKeys: ["full_body", "strength_upper"] },
      { type: "Cardio", focus: "Endurance", duration: 30, exerciseKeys: ["cardio"] },
      { type: "Rest Day", focus: "Full Rest", duration: 0, exerciseKeys: [], rest: true },
      { type: "Full Body Workout", focus: "Strength & Tone", duration: 40, exerciseKeys: ["strength_lower", "full_body"] },
      { type: "HIIT", focus: "Fat Burn & Fitness", duration: 25, exerciseKeys: ["hiit"] },
      { type: "Active Recovery", focus: "Recovery", duration: 20, exerciseKeys: ["recovery"], rest: true },
      { type: "Rest Day", focus: "Full Rest", duration: 0, exerciseKeys: [], rest: true },
    ],
  };

  const template = templates[goal] ?? templates.MAINTAIN;
  const maxExercises = fitnessLevel === "BEGINNER" ? 4 : fitnessLevel === "INTERMEDIATE" ? 5 : 6;

  for (let i = 0; i < 7; i++) {
    const t = template[i];
    let exercises: Exercise[] = [];

    if (!t.rest || t.exerciseKeys.length > 0) {
      // Collect exercises from the specified categories
      const pool: Exercise[] = [];
      for (const key of t.exerciseKeys) {
        const exs = EXERCISES[key] ?? [];
        // Filter by difficulty
        const filtered = fitnessLevel === "BEGINNER"
          ? exs.filter(e => e.difficulty === "beginner")
          : fitnessLevel === "INTERMEDIATE"
            ? exs.filter(e => e.difficulty !== "advanced")
            : exs;
        pool.push(...(filtered.length > 0 ? filtered : exs));
      }
      // Deduplicate by name and pick up to maxExercises
      const seen = new Set<string>();
      for (const ex of pool) {
        if (!seen.has(ex.name) && exercises.length < maxExercises) {
          seen.add(ex.name);
          exercises.push(ex);
        }
      }
    }

    plans.push({
      day: `Day ${i + 1}`,
      dayName: days[i],
      workoutType: t.type,
      focus: t.focus,
      durationMin: t.duration,
      exercises,
      isRest: !!t.rest && t.exerciseKeys.length === 0,
    });
  }

  return plans;
}

// ─── Routes ──────────────────────────────────────────────────────────────

// GET /api/workouts/plan — get weekly workout plan
router.get("/plan", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const user = await User.findById(userId);
    if (!user) { res.status(404).json({ success: false, data: {}, message: "User not found" }); return; }

    const plan = generateWeeklyPlan(user.goal, user.fitnessLevel);

    // Determine today's day of week (0=Sun, 1=Mon, ...) → map to plan index
    const dayOfWeek = new Date().getDay();
    const todayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Mon=0 ... Sun=6

    res.status(200).json({
      success: true,
      data: { plan, todayIndex, goal: user.goal, fitnessLevel: user.fitnessLevel },
      message: "Weekly workout plan",
    });
  } catch (error) { next(error); }
});

// POST /api/workouts/log — log a completed workout session
router.post("/log", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { workoutType, durationMin, completed, exercises } = req.body as {
      workoutType: string;
      durationMin: number;
      completed: boolean;
      exercises?: Array<{ name: string; sets: number; repsOrDuration: string; done: boolean }>;
    };

    const today = todayStr();
    const session = await WorkoutSession.create({
      userId,
      date: today,
      workoutType,
      durationMin: durationMin ?? 30,
      completed: completed ?? true,
      xpEarned: completed ? 30 : 10,
      exercises: exercises ?? [],
    });

    // Award XP and update streak
    const xpGained = session.xpEarned;
    const user = await User.findById(userId);
    if (user) {
      // Check if yesterday had a session (for streak)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);
      const yesterdaySession = await WorkoutSession.findOne({ userId, date: yesterdayStr, completed: true });

      const newStreak = (yesterdaySession || user.streakCount === 0) ? user.streakCount + 1 : 1;
      await User.findByIdAndUpdate(userId, {
        $inc: { xpPoints: xpGained },
        streakCount: newStreak,
      });
    }

    res.status(201).json({ success: true, data: { session, xpGained }, message: "Workout logged" });
  } catch (error) { next(error); }
});

// GET /api/workouts/history — recent workout sessions
router.get("/history", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const sessions = await WorkoutSession.find({ userId }).sort({ date: -1 }).limit(20).lean();
    res.status(200).json({ success: true, data: { sessions }, message: "Workout history" });
  } catch (error) { next(error); }
});

// GET /api/workouts/today — check if today has a logged session
router.get("/today", authenticateToken, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const today = todayStr();
    const session = await WorkoutSession.findOne({ userId, date: today }).lean() as IWorkoutSession | null;
    res.status(200).json({ success: true, data: { session, completed: !!session?.completed }, message: "Today's workout" });
  } catch (error) { next(error); }
});

export default router;
