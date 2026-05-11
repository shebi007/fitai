import mongoose from "mongoose";

/**
 * Connects to MongoDB using the same pattern as `server/src/config/db.ts`
 * (Atlas-friendly: force IPv4 when needed).
 */
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is missing in environment variables");
  }

  await mongoose.connect(uri, { family: 4 });
  console.log("MongoDB connected");
}
