"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toPublicUser = toPublicUser;
/** API-safe user shape (matches web `User` + extra fields from DB). */
function toPublicUser(doc) {
    const raw = doc.toObject({ versionKey: false });
    const id = String(raw._id);
    const { _id, passwordHash: _pw, ...rest } = raw;
    void _id;
    void _pw;
    return { id, ...rest };
}
