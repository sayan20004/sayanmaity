"use client"

import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  ReceiptText,
  Search,
  UsersRound,
  X,
} from "lucide-react"

import { portfolioConfig, type ProjectItem } from "@/data/portfolio"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const PROJECT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "yatrayog-cabkaro": CarFront,
  "ezy-billing": ReceiptText,
  "lead-management-system": UsersRound,
  "lilavati-college-cms": GraduationCap,
  "quanto-track": ClipboardCheck,
}

export function ProjectsSection() {
  const { projects, projectCategories } = portfolioConfig
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All")
  const [searchQuery, setSearchQuery] = React.useState<string>("")
  const [activeProject, setActiveProject] = React.useState<ProjectItem | null>(null)

  const filteredProjects = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    return projects.filter((project) => {
      const matchesCategory =
        selectedCategory === "All" || project.category === selectedCategory

      if (!matchesCategory) return false
      if (!q) return true

      return (
        project.title.toLowerCase().includes(q) ||
        project.subtitle.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.role.toLowerCase().includes(q) ||
        project.tags.some((tag) => tag.toLowerCase().includes(q))
      )
    })
  }, [projects, selectedCategory, searchQuery])

  const activeIndex = activeProject
    ? projects.findIndex((p) => p.id === activeProject.id)
    : -1

  const handleCycleProject = (direction: -1 | 1) => {
    if (activeIndex === -1) return
    const nextIndex = (activeIndex + direction + projects.length) % projects.length
    setActiveProject(projects[nextIndex])
  }

  return (
    <section id="projects" className="scroll-mt-20 py-14 sm:py-16">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
              01 / Selected Work
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Projects
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              End-to-end applications, CMS builds, and validated software products
              delivered across mobility, billing, education, and workforce operations.
            </p>
          </div>
          <Badge variant="outline" className="w-fit font-mono text-xs">
            {filteredProjects.length} of {projects.length} shown
          </Badge>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={selectedCategory}
            onValueChange={(value) => setSelectedCategory(String(value))}
            className="no-scrollbar w-full overflow-x-auto overflow-y-hidden sm:w-auto"
          >
            <TabsList className="h-9 w-max">
              {projectCategories.map((category) => (
                <TabsTrigger key={category} value={category} className="px-2.5 text-xs">
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter projects or skills..."
              aria-label="Filter projects or skills"
              className="h-9 pl-8 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <Card className="border-dashed py-10 text-center">
            <CardContent className="flex flex-col items-center gap-3">
              <p className="text-sm text-muted-foreground">
                No projects match the current filter criteria.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory("All")
                  setSearchQuery("")
                }}
              >
                Reset filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredProjects.map((project) => {
              const IconComponent = PROJECT_ICONS[project.id] ?? ClipboardCheck

              return (
                <Card
                  key={project.id}
                  className="flex h-full flex-col justify-between transition-all hover:ring-foreground/25"
                >
                  <div className="space-y-4">
                    <CardHeader className="gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/50 text-foreground">
                            <IconComponent className="size-4" />
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {project.index}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[11px]">
                          {project.category}
                        </Badge>
                      </div>

                      <div className="space-y-1">
                        <CardTitle className="text-lg">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="text-left transition-colors hover:underline underline-offset-4"
                          >
                            {project.title}
                          </button>
                        </CardTitle>
                        <CardDescription className="text-xs font-medium">
                          {project.subtitle} · {project.role}
                        </CardDescription>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="font-normal text-[11px]"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </div>

                  <CardFooter className="mt-4 justify-between gap-2 py-3">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {project.status}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveProject(project)}
                      className="group/btn h-7 px-2 text-xs"
                    >
                      Inspect details
                      <ArrowUpRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(activeProject)}
        onOpenChange={(open) => {
          if (!open) setActiveProject(null)
        }}
      >
        {activeProject && (
          <DialogContent className="sm:max-w-lg">
            <DialogHeader className="space-y-2.5 pr-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono text-[11px]">
                  {activeProject.index}
                </Badge>
                <Badge variant="secondary" className="text-[11px]">
                  {activeProject.category}
                </Badge>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {activeProject.status}
                </span>
              </div>
              <DialogTitle className="text-xl font-semibold">
                {activeProject.title}
              </DialogTitle>
              <DialogDescription>
                {activeProject.subtitle} — {activeProject.role}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-1">
              <div className="rounded-lg border border-border/80 bg-muted/40 p-3.5">
                <p className="mb-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  Work Description
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  {activeProject.description}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  Key Scope & Deliverables
                </p>
                <ul className="space-y-2">
                  {activeProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-foreground" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  Capabilities
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeProject.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="font-normal">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCycleProject(-1)}
                >
                  <ArrowLeft className="size-3.5" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCycleProject(1)}
                >
                  Next
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
              <Button
                variant="default"
                size="sm"
                onClick={() => setActiveProject(null)}
              >
                Done
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
