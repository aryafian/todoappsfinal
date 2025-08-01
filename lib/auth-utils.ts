import { cookies } from "next/headers"

export function getAuthToken(): string | undefined {
  const cookieStore = cookies()
  return cookieStore.get("auth-token")?.value
}

export function setAuthToken(token: string) {
  const cookieStore = cookies()
  cookieStore.set("auth-token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  })
}

export function clearAuthToken() {
  const cookieStore = cookies()
  cookieStore.set("auth-token", "", {
    expires: new Date(0),
    path: "/",
  })
}
