"use client"

import * as React from "react"
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Send,
} from "lucide-react"

import { portfolioConfig } from "@/data/portfolio"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { cn } from "@/lib/utils"
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function ContactSection() {
  const { profile } = portfolioConfig
  const { copied, copy } = useCopyToClipboard()
  const [name, setName] = React.useState("")
  const [senderEmail, setSenderEmail] = React.useState("")
  const [subject, setSubject] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const buildMailtoHref = () => {
    const finalSubject = subject.trim() || `Portfolio Inquiry from ${name.trim() || "Visitor"}`
    const bodyLines = [
      name.trim() ? `Name: ${name.trim()}` : "",
      senderEmail.trim() ? `Email: ${senderEmail.trim()}` : "",
      "",
      message.trim(),
    ]
      .filter((line, index, arr) => line !== "" || (index > 0 && arr[index - 1] !== ""))
      .join("\n")

    return `mailto:${profile.email}?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(bodyLines)}`
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setError("Please fill in your name, email address, and message.")
      return
    }

    setError(null)
    setSubmitted(true)
    window.location.href = buildMailtoHref()
  }

  const handleReset = () => {
    setName("")
    setSenderEmail("")
    setSubject("")
    setMessage("")
    setSubmitted(false)
    setError(null)
  }

  return (
    <section id="contact" className="scroll-mt-20 py-14 sm:py-16">
      <div className="space-y-8">
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            04 / Get in Touch
          </p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Contact
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            Have a product idea, engineering role, or project you want to discuss?
            Copy my email directly or send a quick message below.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
          <div className="space-y-4 md:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Direct Email</CardTitle>
                <CardDescription className="text-xs">
                  Fastest way to reach me
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
                  <span className="truncate font-mono text-xs">
                    {profile.email}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => copy(profile.email)}
                    aria-label="Copy email address"
                  >
                    {copied ? (
                      <Check className="size-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => copy(profile.email)}
                  >
                    {copied ? "Copied!" : "Copy Email"}
                  </Button>
                  <a
                    href={`mailto:${profile.email}`}
                    className={cn(
                      buttonVariants({ variant: "default", size: "sm" }),
                      "flex-1"
                    )}
                  >
                    <Mail className="size-3.5" />
                    Email Me
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Profiles</CardTitle>
                <CardDescription className="text-xs">
                  Links &amp; online presence
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "justify-between px-2.5"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <GitHubIcon className="size-3.5" />
                    GitHub
                  </span>
                  <ExternalLink className="size-3 text-muted-foreground" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "justify-between px-2.5"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <LinkedInIcon className="size-3.5" />
                    LinkedIn
                  </span>
                  <ExternalLink className="size-3 text-muted-foreground" />
                </a>
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "justify-between px-2.5"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Globe className="size-3.5" />
                    sayanmaity.me
                  </span>
                  <ExternalLink className="size-3 text-muted-foreground" />
                </a>
                <a
                  href={profile.resumeUrl}
                  download={profile.resumeFileName}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "justify-between px-2.5"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <FileText className="size-3.5" />
                    Resume (PDF)
                  </span>
                  <Download className="size-3 text-muted-foreground" />
                </a>
              </CardContent>
            </Card>
          </div>

          <Card className="md:col-span-3">
            <CardHeader>
              <CardTitle>Send a message</CardTitle>
              <CardDescription>
                Fill out the form to draft an email directly in your mail app.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-muted/40 p-5">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-5 text-emerald-500" />
                    <p className="text-sm font-medium">
                      Email draft prepared for {profile.email}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    If your mail client did not open automatically, click below to
                    launch the pre-filled email or copy the address directly.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildMailtoHref()}
                      className={cn(buttonVariants({ variant: "default", size: "sm" }))}
                    >
                      <Mail className="size-3.5" />
                      Open Email Client
                    </a>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleReset}
                    >
                      Send another message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name">Name</Label>
                      <Input
                        id="contact-name"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email">Email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-subject">Subject (optional)</Label>
                    <Input
                      id="contact-subject"
                      placeholder="Project inquiry / Collaboration"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      placeholder="Tell me a bit about your project, timeline, or question..."
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {error}
                    </p>
                  )}

                  <Button type="submit" size="lg" className="w-full sm:w-auto">
                    <Send className="size-3.5" />
                    Send Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
