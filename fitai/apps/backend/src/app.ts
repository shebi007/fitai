import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth";
import onboardingRoutes from "./routes/onboarding";
import userRoutes from "./routes/users";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/onboarding", onboardingRoutes);

app.use(errorHandler);

export default app;
