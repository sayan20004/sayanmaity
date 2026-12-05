import crypto from "node:crypto"
import { io } from "next/cache"
import { cookies } from "next/headers"

export const ADMIN_COOKIE_NAME = "portfolio_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

export function isAdminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim())
}

function getSigningSecret(): string {
  const explicitSecret = process.env.ADMIN_SESSION_SECRET?.trim()
  if (explicitSecret) {
    return explicitSecret
  }

  const password = process.env.ADMIN_PASSWORD?.trim() ?? ""
  return crypto
    .createHash("sha256")
    .update(`portfolio-admin-secret:${password}`)
    .digest("hex")
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadBase64)
    .digest("base64url")
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSWORD?.trim()
  if (!configured) return false

  const a = crypto.createHash("sha256").update(candidate).digest()
  const b = crypto.createHash("sha256").update(configured).digest()
  return crypto.timingSafeEqual(a, b)
}

export function createAdminSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  const payloadBase64 = Buffer.from(
    JSON.stringify({ role: "admin", exp }),
    "utf8"
  ).toString("base64url")
  const signature = signPayload(payloadBase64)
  return `${payloadBase64}.${signature}`
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || !isAdminPasswordConfigured()) return false

  const dotIdx = token.indexOf(".")
  if (dotIdx <= 0) return false

  const payloadBase64 = token.slice(0, dotIdx)
  const providedSig = token.slice(dotIdx + 1)
  if (!payloadBase64 || !providedSig) return false

  const expectedSig = signPayload(payloadBase64)
  const providedBuf = Buffer.from(providedSig, "utf8")
  const expectedBuf = Buffer.from(expectedSig, "utf8")
  if (providedBuf.length !== expectedBuf.length) return false
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadBase64, "base64url").toString("utf8")
    ) as { role?: string; exp?: number }

    if (parsed.role !== "admin" || typeof parsed.exp !== "number") {
      return false
    }

    return parsed.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  await io()
  return verifyAdminSessionToken(token)
}

export function getAdminSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  }
}
