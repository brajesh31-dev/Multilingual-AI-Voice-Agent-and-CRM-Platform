/** Independent authentication primitives for future local backend integration. */
import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value) => createHash("sha256").update(value, "utf8").digest();
function validSecret(value) {
  return typeof value === "string" && value.length >= 32 && value.length <= 1024 &&
    value.trim() === value && !/\s/.test(value);
}

/** Reject absent configuration, missing headers and invalid credentials. */
export function verifySharedSecret(provided, expected) {
  if (!validSecret(expected) || !validSecret(provided)) return false;
  return timingSafeEqual(digest(provided), digest(expected));
}

/** A single local operator token is not a production identity or RBAC system. */
export function verifyOperator(authorization, expected) {
  if (typeof authorization !== "string" || authorization.length > 1031) return false;
  const match = /^Bearer ([^\s]+)$/.exec(authorization);
  return Boolean(match && verifySharedSecret(match[1], expected));
}

export function assertSeparateSecrets(operator, webhook) {
  if (!validSecret(operator) || !validSecret(webhook) || verifySharedSecret(operator, webhook)) {
    throw new Error("Configure distinct operator and webhook secrets");
  }
}
