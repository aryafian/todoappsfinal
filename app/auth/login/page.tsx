"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { authApi } from "@/lib/api"
import { useAuthStore } from "@/lib/store"
import Link from "next/link"

// ✅ Komponen Input Label Mengambang
function FloatingLabelInput({
  id,
  type = "text",
  value,
  onChange,
  disabled = false,
  placeholder,
  label,
  focusColor = "blue"
}: {
  id: string
  type?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  disabled?: boolean
  placeholder?: string
  label: string
  focusColor?: string
}) {
  const color = {
    blue: "peer-focus:text-blue-600",
    red: "peer-focus:text-red-600",
    green: "peer-focus:text-green-600"
  }[focusColor] ?? "peer-focus:text-blue-600"

  return (
    <div className="relative">
      <Input
        id={id}
        type={type}
        placeholder={placeholder ?? " "}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="peer w-full pt-2 pb-2 text-xs"
        required
      />
      <label
        htmlFor={id}
        className={`absolute left-3 bg-white px-1 transition-all duration-200
          text-xs text-gray-500
          peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400
          peer-focus:-top-3 peer-focus:text-xs ${color}
          ${value ? "-top-3 text-sm " + color : ""}
        `}
      >
        {label}
      </label>
    </div>
  )
}

// ✅ Halaman Login
export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const { login } = useAuthStore()

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      if (data.token && data.user) {
        login(data.user, data.token)
        document.cookie = `auth-token=${data.token}; path=/; max-age=${7 * 24 * 60 * 60}`
        toast.success("Login successful!")
        router.push("/dashboard")
      } else {
        throw new Error("Invalid response format")
      }
    },
    onError: (error: any) => {
      let errorMessage = "Login failed. Please try again."
      if (error.response?.status === 401)
        errorMessage = "Invalid email or password."
      else if (error.response?.status === 422)
        errorMessage = "Please check your email and password format."
      else if (error.message?.includes("Network"))
        errorMessage = "Network error. Please check your connection."
      else if (error.response?.data?.message)
        errorMessage = error.response.data.message
      toast.error(errorMessage)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return toast.error("Please fill in all fields")
    if (!email.includes("@"))
      return toast.error("Please enter a valid email address")
    loginMutation.mutate({ email, password })
  }

  return (
    <div className="relative min-h-screen bg-gray-100 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* White shape background */}
      <div
        className="absolute top-[5%] left-[51%] transform -translate-x-1/2 -translate-y-1/2 rotate-[4deg] w-[1335px] h-[500px] bg-white rounded-[4rem] border border-gray-300 z-0"
        style={{ borderWidth: "0px" }}
      ></div>

      {/* Title and subtitle outside container */}
      <div className="mb-12 text-center max-w-md w-full px-4 relative z-10">
        <h1 className="text-4xl font-extrabold text-gray-900">Sign In</h1>
        <p className="mt-4 text-gray-500 text-xs">Just sign in if you have an account in here. Enjoy our Website</p>
      </div>

      {/* Form container */}
      <div className="max-w-md w-full bg-white rounded-3xl shadow-lg p-8 space-y-6 relative z-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <FloatingLabelInput
            id="email"
            type="email"
            label="Your Email / Username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loginMutation.isPending}
            focusColor="blue"
          />

          {/* Password */}
          <div className="relative">
            <FloatingLabelInput
              id="password"
              type={showPassword ? "text" : "password"}
              label="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loginMutation.isPending}
              focusColor="blue"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              disabled={loginMutation.isPending}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-gray-400" />
              ) : (
                <Eye className="h-4 w-4 text-gray-400" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center space-x-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded bg-blue-600 text-white focus:ring-blue-500"
                disabled={loginMutation.isPending}
              />
              <span className="text-sm text-gray-700">Remember Me</span>
            </label>
            <Link href="#" className="text-sm font-medium text-blue-600 hover:text-blue-500">
              Forgot Password
            </Link>
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Login"
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/auth/register" className="text-sm font-medium text-blue-600 hover:text-blue-500">
            Don't have a Square account? Sign Up
          </Link>
        </div>
      </div>
    </div>
  )
}
