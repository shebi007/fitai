"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const zod_1 = require("zod");
function isMongoDuplicateKeyError(err) {
    return Boolean(err &&
        typeof err === "object" &&
        "code" in err &&
        err.code === 11000);
}
/**
 * Handles validation, Mongo duplicate key, and generic server errors centrally.
 */
const errorHandler = (err, _req, res, _next) => {
    if (err instanceof zod_1.ZodError) {
        res.status(400).json({
            success: false,
            data: {
                errors: err.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            },
            error: {
                type: "VALIDATION_ERROR",
                details: err.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            },
            message: "Validation failed",
        });
        return;
    }
    if (isMongoDuplicateKeyError(err)) {
        res.status(409).json({
            success: false,
            data: {},
            error: {
                type: "DUPLICATE_KEY",
                details: [{ field: "email", message: "Email already exists" }],
            },
            message: "Email already exists",
        });
        return;
    }
    if (err instanceof mongoose_1.default.Error.ValidationError) {
        res.status(400).json({
            success: false,
            data: {
                errors: Object.entries(err.errors).map(([field, e]) => ({
                    field,
                    message: e.message,
                })),
            },
            error: {
                type: "VALIDATION_ERROR",
                details: Object.entries(err.errors).map(([field, e]) => ({
                    field,
                    message: e.message,
                })),
            },
            message: "Validation failed",
        });
        return;
    }
    console.error("[fitai] Unhandled error:", err);
    const isProd = process.env.NODE_ENV === "production";
    res.status(500).json({
        success: false,
        data: isProd
            ? {}
            : {
                detail: err instanceof Error ? err.message : String(err),
            },
        error: {
            type: "INTERNAL_ERROR",
            details: isProd
                ? []
                : [{ field: "server", message: err instanceof Error ? err.message : String(err) }],
        },
        message: isProd ? "Internal server error" : err instanceof Error ? err.message : "Internal server error",
    });
};
exports.errorHandler = errorHandler;
