import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth";
import onboardingRoutes from "./routes/onboarding";
import userRoutes from "./routes/users";
import logsRoutes from "./routes/logs";
import workoutsRoutes from "./routes/workouts";
import dietRoutes from "./routes/diet";
import progressRoutes from "./routes/progress";
import gamificationRoutes from "./routes/gamification";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/onboarding", onboardingRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/workouts", workoutsRoutes);
app.use("/api/diet", dietRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/gamification", gamificationRoutes);

app.use(errorHandler);

export default app;
