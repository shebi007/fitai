"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./loadEnv");
const app_1 = __importDefault(require("./app"));
const db_1 = require("./lib/db");
/** Default 5001 so FitAI can run alongside legacy `server/` (usually :5000). */
const PORT = Number(process.env.PORT ?? 5001);
async function bootstrap() {
    await (0, db_1.connectDB)();
    await new Promise((resolve, reject) => {
        const server = app_1.default.listen(PORT, () => {
            console.log(`FitAI backend server started on port ${PORT}`);
            resolve();
        });
        server.on("error", (err) => {
            if (err.code === "EADDRINUSE") {
                console.error(`Port ${PORT} is already in use. Either stop the other process, or set PORT in apps/backend/.env ` +
                    `(e.g. PORT=5002) and point the web app proxy / VITE_API_URL to the same port.`);
            }
            reject(err);
        });
    });
}
bootstrap().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
