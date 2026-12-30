import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "cleanflow_admin";

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || "cleanflow-educational-session-secret";
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export function verifyAdminPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createAdminToken(): string {
  const payload = `ok.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

export function isValidAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = sign(payload);
  const actual = parts[2];
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(actual)) && parts[0] === "ok";
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return isValidAdminToken(store.get(COOKIE)?.value);
}

export function adminCookieOptions() {
  return {
    name: COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: false,
    maxAge: 60 * 60 * 12,
  };
}
