"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { authApi } from "@/lib/api"
import Link from "next/link"

export default function VerifyPage() {
  const [verificationStatus, setVerificationStatus] = useState<"pending" | "success" | "error">("pending")
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const verifyMutation = useMutation({
    mutationFn: authApi.verifyToken,
    onSuccess: (data) => {
      console.log("🎉 Email verification successful:", data)
      setVerificationStatus("success")
      toast.success("Email verified successfully!")

      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push("/auth/login")
      }, 3000)
    },
    onError: (error: any) => {
      console.error("❌ Email verification error:", error)
      setVerificationStatus("error")

      let errorMessage = "Email verification failed."

      if (error.response?.status === 400) {
        errorMessage = "Invalid or expired verification token."
      } else if (error.response?.status === 404) {
        errorMessage = "Verification token not found."
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      }

      toast.error(errorMessage)
    },
  })

  useEffect(() => {
    if (token) {
      verifyMutation.mutate(token)
    } else {
      setVerificationStatus("error")
      toast.error("No verification token provided")
    }
  }, [token])

  const renderContent = () => {
    switch (verificationStatus) {
      case "pending":
        return (
          <>
            <div className="flex justify-center mb-4">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            </div>
            <CardTitle className="text-center">Verifying Email</CardTitle>
            <CardDescription className="text-center">Please wait while we verify your email address...</CardDescription>
          </>
        )

      case "success":
        return (
          <>
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <CardTitle className="text-center text-green-600">Email Verified!</CardTitle>
            <CardDescription className="text-center">
              Your email has been successfully verified. You will be redirected to the login page shortly.
            </CardDescription>
            <div className="mt-4 text-center">
              <Link href="/auth/login">
                <Button className="bg-blue-600 hover:bg-blue-700">Go to Login</Button>
              </Link>
            </div>
          </>
        )

      case "error":
        return (
          <>
            <div className="flex justify-center mb-4">
              <XCircle className="h-12 w-12 text-red-600" />
            </div>
            <CardTitle className="text-center text-red-600">Verification Failed</CardTitle>
            <CardDescription className="text-center">
              We couldn't verify your email address. The link may be invalid or expired.
            </CardDescription>
            <div className="mt-4 text-center space-x-2">
              <Link href="/auth/register">
                <Button variant="outline">Register Again</Button>
              </Link>
              <Link href="/auth/login">
                <Button className="bg-blue-600 hover:bg-blue-700">Go to Login</Button>
              </Link>
            </div>
          </>
        )
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">{renderContent()}</CardHeader>
      </Card>
    </div>
  )
}
