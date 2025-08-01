"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

export async function logoutAction() {
  const cookieStore = cookies()

  // Clear the auth token cookie
  cookieStore.set("auth-token", "", {
    expires: new Date(0),
    path: "/",
  })

  redirect("/auth/login")
}
