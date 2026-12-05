import { CheckCircle2, Hash, Info } from "lucide-react"

import type { BlogBlock } from "@/data/blog"

interface BlogArticleContentProps {
  blocks: BlogBlock[]
}

export function BlogArticleContent({ blocks }: BlogArticleContentProps) {
  const headingNumbers = new Map(
    blocks
      .filter(
        (block): block is Extract<BlogBlock, { type: "heading" }> =>
          block.type === "heading"
      )
      .map((heading, idx) => [heading.id, String(idx + 1).padStart(2, "0")])
  )

  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const sectionNumber = headingNumbers.get(block.id) ?? "01"

            return (
              <h2
                key={block.id}
                id={block.id}
                className="group scroll-mt-24 pt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                <a
                  href={`#${block.id}`}
                  className="inline-flex items-baseline gap-2.5 transition-colors hover:text-foreground/85"
                >
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    {sectionNumber}
                  </span>
                  <span>{block.text}</span>
                  <Hash className="size-4 shrink-0 self-center text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
              </h2>
            )
          }

          case "paragraph":
            return (
              <p
                key={`p-${index}`}
                className="text-[15px] leading-7 text-muted-foreground"
              >
                {block.text}
              </p>
            )

          case "list":
            return (
              <ul key={`list-${index}`} className="space-y-2.5 py-1">
                {block.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[15px] leading-relaxed text-muted-foreground"
                  >
                    <CheckCircle2 className="mt-1 size-4 shrink-0 text-foreground" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )

          case "code":
            return (
              <div
                key={`code-${index}`}
                className="overflow-hidden rounded-xl border border-border bg-muted/40"
              >
                <div className="flex items-center justify-between border-b border-border/80 bg-muted/60 px-4 py-2 font-mono text-xs text-muted-foreground">
                  <span>{block.filename ?? "snippet"}</span>
                  <span className="uppercase">{block.language}</span>
                </div>
                <pre className="no-scrollbar overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground sm:text-[13px]">
                  <code>{block.code}</code>
                </pre>
              </div>
            )

          case "callout":
            return (
              <div
                key={`callout-${index}`}
                className="rounded-xl border border-border bg-card p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {block.title}
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {block.text}
                    </p>
                  </div>
                </div>
              </div>
            )
        }
      })}
    </div>
  )
}
