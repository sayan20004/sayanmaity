import { cookies } from "next/headers"

import {
  createAdminSessionToken,
  getAdminSessionCookieOptions,
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from "@/lib/admin-auth"

export async function POST(request: Request) {
  if (!isAdminPasswordConfigured()) {
    return Response.json(
      {
        error:
          "ADMIN_PASSWORD is not configured on the server. Add it to .env.local.",
      },
      { status: 503 }
    )
  }

  let body: { password?: unknown }
  try {
    body = (await request.json()) as { password?: unknown }
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 })
  }

  const password = typeof body.password === "string" ? body.password : ""
  if (!password || !verifyAdminPassword(password)) {
    return Response.json({ error: "Invalid password." }, { status: 401 })
  }

  const token = createAdminSessionToken()
  const cookieStore = await cookies()
  cookieStore.set({
    ...getAdminSessionCookieOptions(),
    value: token,
  })

  return Response.json({ ok: true })
}
