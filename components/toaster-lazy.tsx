"use client"

import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"

const Toaster = dynamic(() => import("@/components/ui/sonner").then((mod) => mod.Toaster), {
  ssr: false,
  loading: () => null,
})

/** Only blog posts raise toasts (their copy buttons), so only they load this. */
export default function ToasterLazy() {
  return usePathname()?.startsWith("/blog/") ? <Toaster /> : null
}
