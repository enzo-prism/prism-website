"use client"

import { initializeScrollOptimizations, isTouchDevice, optimizeTouchScrolling } from "@/utils/scroll-optimization"
import { useEffect } from "react"

export default function ScrollManager() {
  useEffect(() => {
    // Detect Safari desktop more accurately
    const isSafariDesktop = /^((?!chrome|android).)*safari/i.test(navigator.userAgent) && 
                           !('ontouchstart' in window) && 
                           !navigator.maxTouchPoints &&
                           !window.matchMedia("(pointer: coarse)").matches
    
    // Initialize scroll optimizations only for non-Safari desktop
    if (!isSafariDesktop) {
      initializeScrollOptimizations()
    }

    // Additional mobile-specific optimizations
    if (isTouchDevice() && !isSafariDesktop) {
      // Optimize main scrollable areas
      const scrollableElements = document.querySelectorAll(".scroll-container, [data-scrollable]")
      scrollableElements.forEach((element) => {
        optimizeTouchScrolling(element as HTMLElement)
      })
    }

    // Never set `scroll-behavior: smooth` on the page: route changes and the
    // back button scroll the same element, so on phones every tapped link
    // opened far down the next page and slid to its place.
    const mediaQuery = window.matchMedia("(max-width: 768px)")
    const markMobile = () => {
      document.body.classList.toggle("mobile-optimized", mediaQuery.matches)
    }
    mediaQuery.addEventListener("change", markMobile)
    markMobile()

    return () => {
      mediaQuery.removeEventListener("change", markMobile)
    }
  }, [])

  return null // This component doesn't render anything
}
