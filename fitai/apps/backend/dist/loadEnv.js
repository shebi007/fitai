"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
/** `apps/backend` directory (parent of `src/` or `dist/`). */
const backendRoot = path_1.default.resolve(__dirname, "..");
// 1) Primary: apps/backend/.env (works regardless of process.cwd())
dotenv_1.default.config({ path: path_1.default.join(backendRoot, ".env") });
// 2) Fallback: read only MONGO_URI from legacy `server/.env` (do not load PORT — avoids clashing with FitAI on :5001)
const serverEnvPath = path_1.default.resolve(backendRoot, "..", "..", "..", "server", ".env");
if (!process.env.MONGO_URI?.trim() && fs_1.default.existsSync(serverEnvPath)) {
    const parsed = dotenv_1.default.parse(fs_1.default.readFileSync(serverEnvPath, "utf8"));
    const mongo = parsed.MONGO_URI?.trim();
    if (mongo) {
        process.env.MONGO_URI = mongo;
    }
}
// Register/login need JWT. Legacy server/.env often has no JWT_SECRET — use a dev-only default.
if (!process.env.JWT_SECRET?.trim() && process.env.NODE_ENV !== "production") {
    process.env.JWT_SECRET = "fitai-dev-jwt-secret-not-for-production";
    console.warn("[fitai] JWT_SECRET is unset — using a development default. Set JWT_SECRET in apps/backend/.env before production.");
}
