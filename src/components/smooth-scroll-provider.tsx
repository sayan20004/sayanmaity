"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { ReactLenis, useLenis } from "lenis/react"

function LenisRouteSync() {
  const pathname = usePathname()
  const lenis = useLenis()
  const previousPathRef = React.useRef<string>(pathname)

  React.useEffect(() => {
    if (!lenis) return
    if (previousPathRef.current === pathname) return

    previousPathRef.current = pathname
    const hash = window.location.hash

    if (hash) {
      const target = document.querySelector<HTMLElement>(hash)
      if (target) {
        lenis.scrollTo(target, { offset: -72 })
        return
      }
    }

    lenis.scrollTo(0, { immediate: true })
  }, [pathname, lenis])

  return null
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        duration: 1.15,
        smoothWheel: true,
        anchors: { offset: -72 },
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        respectReducedMotion: true,
        autoRaf: true,
      }}
    >
      <LenisRouteSync />
      {children}
    </ReactLenis>
  )
}
