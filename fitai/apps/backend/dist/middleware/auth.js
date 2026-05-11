"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
/**
 * Verifies JWT bearer token and attaches decoded user id to request.
 */
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            success: false,
            data: {},
            message: "Unauthorized: token missing",
        });
        return;
    }
    const token = authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        res.status(500).json({
            success: false,
            data: {},
            message: "JWT secret is not configured",
        });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, jwtSecret);
        req.user = { id: decoded.userId };
        next();
    }
    catch (_error) {
        res.status(401).json({
            success: false,
            data: {},
            message: "Unauthorized: invalid token",
        });
    }
};
exports.authenticateToken = authenticateToken;
