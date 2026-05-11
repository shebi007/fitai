import "./loadEnv";
import type { Server } from "http";
import app from "./app";
import { connectDB } from "./lib/db";

/** Default 5001 so FitAI can run alongside legacy `server/` (usually :5000). */
const PORT = Number(process.env.PORT ?? 5001);

async function bootstrap(): Promise<void> {
  await connectDB();

  await new Promise<void>((resolve, reject) => {
    const server: Server = app.listen(PORT, () => {
      console.log(`FitAI backend server started on port ${PORT}`);
      resolve();
    });
    server.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        console.error(
          `Port ${PORT} is already in use. Either stop the other process, or set PORT in apps/backend/.env ` +
            `(e.g. PORT=5002) and point the web app proxy / VITE_API_URL to the same port.`
        );
      }
      reject(err);
    });
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
