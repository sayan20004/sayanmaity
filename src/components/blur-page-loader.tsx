"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { Loader2 } from "lucide-react"

import { portfolioConfig } from "@/data/portfolio"
import { cn } from "@/lib/utils"

export function BlurPageLoader({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [initialStage, setInitialStage] = React.useState<
    "loading" | "fading" | "done"
  >("loading")
  const [pendingPath, setPendingPath] = React.useState<string | null>(null)
  const navTimeoutRef = React.useRef<number | null>(null)

  const isNavigating = pendingPath !== null && pendingPath !== pathname
  const isOverlayActive = initialStage === "loading" || isNavigating
  const showOverlayElement = initialStage !== "done" || isNavigating

  // Smoothly clear the initial page-load blur curtain once hydrated and painted.
  React.useEffect(() => {
    let settleTimer: number | undefined
    let doneTimer: number | undefined

    const rafId = window.requestAnimationFrame(() => {
      settleTimer = window.setTimeout(() => {
        setInitialStage("fading")
        doneTimer = window.setTimeout(() => {
          setInitialStage("done")
        }, 360)
      }, 150)
    })

    return () => {
      window.cancelAnimationFrame(rafId)
      if (settleTimer !== undefined) window.clearTimeout(settleTimer)
      if (doneTimer !== undefined) window.clearTimeout(doneTimer)
    }
  }, [])

  // Trigger blur transition during internal client-side route navigation.
  React.useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null
      const anchor = target?.closest("a")
      if (!anchor) return

      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        !anchor.href
      ) {
        return
      }

      let nextUrl: URL
      try {
        nextUrl = new URL(anchor.href, window.location.href)
      } catch {
        return
      }

      if (nextUrl.origin !== window.location.origin) return
      if (nextUrl.pathname === pathname) return

      setPendingPath(nextUrl.pathname)
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current)
      }
      navTimeoutRef.current = window.setTimeout(() => {
        setPendingPath(null)
      }, 4000)
    }

    document.addEventListener("click", handleDocumentClick, true)
    return () => {
      document.removeEventListener("click", handleDocumentClick, true)
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current)
      }
    }
  }, [pathname])

  return (
    <>
      {showOverlayElement && (
        <div
          aria-hidden={!isOverlayActive}
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center transition-all duration-350 ease-out",
            initialStage === "loading" && "blur-curtain-fallback",
            isOverlayActive
              ? "bg-background/50 opacity-100 backdrop-blur-md"
              : "pointer-events-none bg-background/0 opacity-0 backdrop-blur-none"
          )}
        >
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-full border border-border/80 bg-card/85 px-4 py-2 text-xs font-medium text-foreground shadow-sm backdrop-blur-xl transition-all duration-300",
              isOverlayActive ? "scale-100 opacity-100" : "scale-95 opacity-0"
            )}
          >
            <span className="font-mono text-[11px] font-semibold text-muted-foreground">
              {portfolioConfig.profile.initials}
            </span>
            <Loader2 className="size-3.5 animate-spin text-foreground" />
            <span>Loading...</span>
          </div>
        </div>
      )}

      <div
        className={cn(
          "blur-page-enter min-h-full transition-[filter,opacity] duration-300 ease-out",
          isNavigating
            ? "pointer-events-none opacity-75 blur-[6px]"
            : "opacity-100 blur-0"
        )}
      >
        {children}
      </div>
    </>
  )
}
