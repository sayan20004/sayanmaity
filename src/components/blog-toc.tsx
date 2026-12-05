"use client"

import * as React from "react"
import { useLenis } from "lenis/react"
import { ListTree } from "lucide-react"

import { cn } from "@/lib/utils"

export interface TocHeading {
  id: string
  text: string
}

interface BlogTableOfContentsProps {
  headings: TocHeading[]
}

export function BlogTableOfContents({ headings }: BlogTableOfContentsProps) {
  const [activeId, setActiveId] = React.useState<string>(headings[0]?.id ?? "")
  const lenis = useLenis()

  React.useEffect(() => {
    if (headings.length === 0) return

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          )

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: "-88px 0px -60% 0px",
        threshold: 0,
      }
    )

    for (const element of elements) {
      observer.observe(element)
    }

    return () => observer.disconnect()
  }, [headings])

  const handleJump = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    const target = document.getElementById(id)
    if (!target) return

    event.preventDefault()
    setActiveId(id)
    if (lenis) {
      lenis.scrollTo(target, { offset: -88 })
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
    window.history.replaceState(null, "", `#${id}`)
  }

  if (headings.length === 0) return null

  return (
    <nav
      aria-label="On this page"
      className="rounded-xl border border-border/80 bg-card/50 p-4"
    >
      <p className="mb-3 flex items-center gap-1.5 font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
        <ListTree className="size-3.5" />
        On this page
      </p>
      <ol className="space-y-1 border-l border-border">
        {headings.map((heading, index) => {
          const isActive = activeId === heading.id
          const sectionNumber = String(index + 1).padStart(2, "0")

          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                onClick={(e) => handleJump(e, heading.id)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "-ml-px flex items-start gap-2 border-l-2 py-1.5 pl-3 text-xs leading-snug transition-colors",
                  isActive
                    ? "border-foreground font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                )}
              >
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground/80">
                  {sectionNumber}
                </span>
                <span>{heading.text}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
