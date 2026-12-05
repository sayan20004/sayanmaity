"use client"

import { Check, Link2 } from "lucide-react"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/components/ui/button"

export function CopyArticleLinkButton() {
  const { copied, copy } = useCopyToClipboard()

  const handleCopy = () => {
    if (typeof window === "undefined") return
    copy(window.location.href)
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="gap-1.5 text-xs"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-emerald-500" />
          Copied link
        </>
      ) : (
        <>
          <Link2 className="size-3.5" />
          Copy link
        </>
      )}
    </Button>
  )
}
