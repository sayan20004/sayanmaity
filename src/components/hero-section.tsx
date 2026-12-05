"use client"

import {
  ArrowDownRight,
  Check,
  Copy,
  Download,
  Mail,
  MapPin,
} from "lucide-react"

import { portfolioConfig } from "@/data/portfolio"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { cn } from "@/lib/utils"
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"

export function HeroSection() {
  const { profile, skillGroups } = portfolioConfig
  const { copied, copy } = useCopyToClipboard()

  return (
    <section id="about" className="scroll-mt-20 py-14 sm:py-20">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="gap-2 px-2.5 py-1 font-normal">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {profile.availability}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5" />
              {profile.location}
            </span>
          </div>

          <div className="flex items-start gap-4">
            <Avatar size="lg" className="mt-1 size-12 border border-border">
              <AvatarFallback className="font-mono text-sm font-semibold">
                {profile.initials}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {profile.name}
              </h1>
              <p className="text-base text-muted-foreground sm:text-lg">
                {profile.role}
              </p>
            </div>
          </div>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            {profile.about}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#projects"
              className={cn(buttonVariants({ variant: "default", size: "lg" }))}
            >
              View Projects
              <ArrowDownRight className="size-4" />
            </a>

            <a
              href={profile.resumeUrl}
              download={profile.resumeFileName}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              <Download className="size-4" />
              Download Resume
            </a>

            <Button
              variant="outline"
              size="lg"
              onClick={() => copy(profile.email)}
              className="font-mono text-xs sm:text-sm"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-500" />
                  Copied email
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  {profile.email}
                </>
              )}
            </Button>

            <div className="flex items-center gap-1.5 sm:ml-auto">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className={cn(buttonVariants({ variant: "outline", size: "icon-lg" }))}
              >
                <GitHubIcon className="size-4" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className={cn(buttonVariants({ variant: "outline", size: "icon-lg" }))}
              >
                <LinkedInIcon className="size-4" />
              </a>
              <a
                href={`mailto:${profile.email}`}
                aria-label="Send email"
                className={cn(buttonVariants({ variant: "outline", size: "icon-lg" }))}
              >
                <Mail className="size-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.label}
              className="rounded-xl border border-border/80 bg-card/50 p-4 transition-colors hover:border-border"
            >
              <p className="mb-2.5 font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <Badge key={item} variant="secondary" className="font-normal">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
