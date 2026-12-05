"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { KeyRound, Lock, ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface AdminLoginProps {
  adminConfigured: boolean
  mongoConfigured: boolean
}

export function AdminLogin({
  adminConfigured,
  mongoConfigured,
}: AdminLoginProps) {
  const router = useRouter()
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password.trim()) {
      setError("Enter your admin password.")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })

      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        setError(data.error ?? "Authentication failed.")
        return
      }

      setPassword("")
      router.refresh()
    } catch {
      setError("Network error while signing in.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-16 sm:py-24">
      <Card>
        <CardHeader className="space-y-2">
          <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted/60">
            {adminConfigured ? (
              <Lock className="size-4 text-foreground" />
            ) : (
              <ShieldAlert className="size-4 text-amber-500" />
            )}
          </div>
          <CardTitle className="text-xl">Blog Admin CMS</CardTitle>
          <CardDescription>
            {adminConfigured
              ? "Sign in to create, upload, and manage MongoDB blog articles and SEO metadata."
              : "Configure your environment variables in .env.local to enable Admin CMS authentication."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {!adminConfigured ? (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Create a <code className="font-mono text-foreground">.env.local</code>{" "}
                file in the project root (see{" "}
                <code className="font-mono text-foreground">.env.example</code>)
                with:
              </p>
              <pre className="no-scrollbar overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs text-foreground">
                <code>{`MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=portfolio
ADMIN_PASSWORD=your-strong-password
NEXT_PUBLIC_SITE_URL=http://localhost:3000`}</code>
              </pre>
              <p className="text-xs text-muted-foreground">
                Restart <code className="font-mono">next dev</code> after saving{" "}
                <code className="font-mono">.env.local</code>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!mongoConfigured && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <code className="font-mono">MONGODB_URI</code> is not set yet.
                  You can sign in, then configure MongoDB in{" "}
                  <code className="font-mono">.env.local</code> to persist posts.
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="admin-password">Admin Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter ADMIN_PASSWORD"
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                <KeyRound className="size-3.5" />
                {loading ? "Signing in..." : "Sign in to CMS"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
