// app/client-wrapper.tsx
"use client"

import { Toaster } from "@/components/ui/sonner"
import { ReactNode } from "react"

export default function ClientWrapper({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  )
}
