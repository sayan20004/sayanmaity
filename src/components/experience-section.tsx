import { portfolioConfig } from "@/data/portfolio"
import { Badge } from "@/components/ui/badge"

export function ExperienceSection() {
  const { experience } = portfolioConfig

  return (
    <section id="experience" className="scroll-mt-20 py-14 sm:py-16">
      <div className="space-y-8">
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            02 / Experience & Delivery
          </p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Work Timeline
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            Engineering, CMS development, API integration, and quality validation
            across shipped software engagements.
          </p>
        </div>

        <div className="relative ml-2 space-y-8 border-l border-border pl-6 sm:pl-8">
          {experience.map((item, idx) => (
            <article key={item.id} className="relative space-y-2.5">
              <span
                aria-hidden="true"
                className={`absolute top-1.5 -left-[29px] size-2.5 rounded-full border border-border ring-4 ring-background sm:-left-[37px] ${
                  idx === 0 ? "bg-foreground" : "bg-muted-foreground/60"
                }`}
              />

              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-medium tracking-tight">
                  {item.title}
                </h3>
                <span className="w-fit rounded-md border border-border bg-muted/40 px-2 py-0.5 font-mono text-xs text-muted-foreground">
                  {item.period}
                </span>
              </div>

              <p className="text-xs font-medium text-muted-foreground">
                {item.organization}
              </p>

              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {item.projects.map((project) => (
                  <Badge key={project} variant="outline" className="text-[11px] font-normal">
                    {project}
                  </Badge>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
