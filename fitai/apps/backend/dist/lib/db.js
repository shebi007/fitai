"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
/**
 * Connects to MongoDB using the same pattern as `server/src/config/db.ts`
 * (Atlas-friendly: force IPv4 when needed).
 */
async function connectDB() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error("MONGO_URI is missing in environment variables");
    }
    await mongoose_1.default.connect(uri, { family: 4 });
    console.log("MongoDB connected");
}
