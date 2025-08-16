import crypto from 'crypto';

export function hashPassword(raw: string): string {
  // Use for test only
  return crypto.createHash("sha256").update(raw).digest("hex")
}