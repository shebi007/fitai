import type { HydratedDocument } from "mongoose";

/** API-safe user shape (matches web `User` + extra fields from DB). */
export function toPublicUser(doc: HydratedDocument<unknown>): Record<string, unknown> {
  const raw = doc.toObject({ versionKey: false }) as Record<string, unknown>;
  const id = String(raw._id);
  const { _id, passwordHash: _pw, ...rest } = raw;
  void _id;
  void _pw;
  return { id, ...rest };
}
