"use client"

import * as React from "react"

/** Copies text to the clipboard and exposes a timed confirmation state. */
export function useCopyToClipboard(timeoutMs = 2000) {
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const copy = React.useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current)
        }
        timerRef.current = window.setTimeout(() => {
          setCopied(false)
          timerRef.current = null
        }, timeoutMs)
      } catch {
        setCopied(false)
      }
    },
    [timeoutMs]
  )

  return { copied, copy }
}
