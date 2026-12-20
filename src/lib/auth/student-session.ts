import crypto from "crypto";

const DEFAULT_DEV_SECRET = "ssm-local-dev-session-secret-change-in-production";

function getSecret(): string {
  return process.env.STUDENT_SESSION_SECRET?.trim() || DEFAULT_DEV_SECRET;
}

export function sanitizeStudentCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 8);
}

export function isValidStudentCode(code: string): boolean {
  return /^[0-9]{5}$/.test(code);
}

export function hashValue(input: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(input.trim())
    .digest("hex");
}

export interface StudentSessionPayload {
  studentId: string;
  studentCodeHash: string;
  exp: number;
}

export function createStudentSessionToken(
  studentId: string,
  studentCode: string,
  ttlSeconds = 3600
): string {
  const payload: StudentSessionPayload = {
    studentId,
    studentCodeHash: hashValue(studentCode),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyStudentSessionToken(token: string): StudentSessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as StudentSessionPayload;
    if (!parsed.studentId || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Simple server sliding-window rate limiter (protects student verification against brute-force)
const attemptWindows = new Map<string, number[]>();

export function checkRateLimit(
  bucketKey: string,
  maxAttempts = 8,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const prev = attemptWindows.get(bucketKey) ?? [];
  const recent = prev.filter((ts) => now - ts < windowMs);
  if (recent.length >= maxAttempts) {
    attemptWindows.set(bucketKey, recent);
    return { allowed: false, remaining: 0 };
  }
  recent.push(now);
  attemptWindows.set(bucketKey, recent);
  return { allowed: true, remaining: maxAttempts - recent.length };
}

export function resetRateLimitForTests() {
  attemptWindows.clear();
}
