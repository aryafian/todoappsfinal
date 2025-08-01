"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { authApi } from "@/lib/api"
import Link from "next/link"

function FloatingLabelInput({
  id,
  type = "text",
  value,
  onChange,
  disabled = false,
  placeholder,
  label,
  focusColor = "blue",
  className
}: {
  id: string
  type?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  disabled?: boolean
  placeholder?: string
  label: string
  focusColor?: string
  className?: string
}) {
  const color = {
    blue: "peer-focus:text-blue-600",
    red: "peer-focus:text-red-600",
    green: "peer-focus:text-green-600"
  }[focusColor] ?? "peer-focus:text-blue-600"

  return (
    <div className={"relative " + (className ?? "")}>
      <Input
        id={id}
        type={type}
        placeholder={placeholder ?? " "}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="peer w-full pt-1.5 pb-1.5 text-xs"
        required
      />
      <label
        htmlFor={id}
        className={`absolute left-3 bg-white px-1 transition-all duration-200
          text-xs text-gray-500
          peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400
          peer-focus:-top-3 peer-focus:text-xs ${color}
          ${value ? "-top-3 text-xs " + color : ""}
        `}
      >
        {label}
      </label>
    </div>
  )
}

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [countryCode, setCountryCode] = useState("+62")
  const [country, setCountry] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [aboutYourself, setAboutYourself] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      console.log("🎉 Registration successful:", data)
      toast.success("Registration successful! Please check your email to verify your account.")
      router.push("/auth/verify")
    },
    onError: (error: any) => {
      console.error("❌ Registration error:", error)

      let errorMessage = "Registration failed. Please try again."

      if (error.response?.status === 422) {
        errorMessage = "Please check your input data."
      } else if (error.response?.status === 409) {
        errorMessage = "Email already exists. Please use a different email."
      } else if (error.message?.includes("Network")) {
        errorMessage = "Network error. Please check your connection."
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      }

      toast.error(errorMessage)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      toast.error("Please fill in all required fields")
      return
    }

    if (!email.includes("@")) {
      toast.error("Please enter a valid email address")
      return
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long")
      return
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    // Combine first and last name for fullName
    const fullName = `${firstName} ${lastName}`.trim()

    registerMutation.mutate({
      fullName,
      email: email.includes("@") ? email : `${email}@squareteam.com`,
      password,
    })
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
        <h1 className="text-4xl font-extrabold text-gray-900">Register</h1>
        <p className="mt-4 text-gray-500 text-xs">Let's Sign up first for enter into Square Website. Uh She Up!</p>
      </div>

      {/* Form container */}
      <div className="max-w-md w-full bg-white rounded-3xl shadow-lg p-10 space-y-6 z-10">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* First Name & Last Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FloatingLabelInput
                id="firstName"
                type="text"
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={registerMutation.isPending}
              />
            </div>
            <div>
              <FloatingLabelInput
                id="lastName"
                type="text"
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={registerMutation.isPending}
              />
            </div>
          </div>

          {/* Phone Number & Country */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex">
              <Select value={countryCode} onValueChange={setCountryCode}>
                <SelectTrigger className="w-10 px-1 py-2 border border-gray-300 rounded-l-md focus:ring-2 focus:ring-blue-400 focus:border-transparent [&>svg]:hidden">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="+62">+62</SelectItem>
                  <SelectItem value="+1">+1</SelectItem>
                  <SelectItem value="+44">+44</SelectItem>
                  <SelectItem value="+81">+81</SelectItem>
                </SelectContent>
              </Select>
              <FloatingLabelInput
                id="phoneNumber"
                type="tel"
                label="Phone Number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={registerMutation.isPending}
                placeholder=" "
                className="flex-1 ml-2"
              />
            </div>
            <div>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <SelectValue placeholder="Your Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="indonesia">Indonesia</SelectItem>
                  <SelectItem value="usa">United States</SelectItem>
                  <SelectItem value="uk">United Kingdom</SelectItem>
                  <SelectItem value="japan">Japan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Email Address */}
          <div className="relative max-w-md w-full">
            <FloatingLabelInput
              id="email"
              type="text"
              label="Mail Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={registerMutation.isPending}
              placeholder=" "
              className="pr-15 rounded-r-md"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm select-none pointer-events-none pl-2 bg-white rounded-r-md">
              @squareteam.com
            </span>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <FloatingLabelInput
                id="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={registerMutation.isPending}
                placeholder=" "
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-2 flex items-center"
                disabled={registerMutation.isPending}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>
            <div className="relative">
              <FloatingLabelInput
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                label="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={registerMutation.isPending}
                placeholder=" "
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-2 flex items-center"
                disabled={registerMutation.isPending}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Tell us about yourself */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tell us about yourself</label>
            <Textarea
              placeholder="Hello my name..."
              value={aboutYourself}
              onChange={(e) => setAboutYourself(e.target.value)}
              disabled={registerMutation.isPending}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
            />
          </div>

          {/* Buttons */}
          <div className="flex space-x-4 pt-4">
            <Link href="/auth/login" className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full py-3 px-6 bg-gray-200 text-gray-700 font-medium rounded-md hover:bg-gray-300"
                disabled={registerMutation.isPending}
              >
                Login
              </Button>
            </Link>
            <Button
              type="submit"
              className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Register"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
