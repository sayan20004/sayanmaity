import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SkeletonVariant =
  | "home"
  | "blog-section"
  | "blog-list"
  | "blog-detail"
  | "admin"

interface BlurLoadingSkeletonProps {
  variant?: SkeletonVariant
  className?: string
}

function BlurBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-muted/80 blur-[1.5px]",
        className
      )}
    />
  )
}

export function BlurLoadingSkeleton({
  variant = "blog-list",
  className,
}: BlurLoadingSkeletonProps) {
  if (variant === "blog-section") {
    return (
      <section className={cn("py-14 sm:py-16", className)}>
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <BlurBar className="h-3 w-28" />
              <BlurBar className="h-7 w-24" />
              <BlurBar className="h-4 w-72 max-w-full" />
            </div>
            <BlurBar className="h-8 w-36 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[0, 1, 2].map((item) => (
              <Card
                key={item}
                className={cn(
                  "bg-card/60 backdrop-blur-md",
                  item === 0 && "md:col-span-2"
                )}
              >
                <CardHeader className="space-y-3">
                  <BlurBar className="h-3 w-48" />
                  <BlurBar className="h-5 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <BlurBar className="h-4 w-full" />
                  <BlurBar className="h-4 w-5/6" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (variant === "blog-detail") {
    return (
      <div className={cn("space-y-8 py-12 sm:py-16", className)}>
        <div className="space-y-4">
          <BlurBar className="h-7 w-36 rounded-lg" />
          <BlurBar className="h-4 w-56" />
          <BlurBar className="h-10 w-5/6" />
          <BlurBar className="h-5 w-3/4" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_224px]">
          <div className="space-y-5">
            <Card className="bg-card/60 backdrop-blur-md">
              <CardContent className="space-y-3 pt-4">
                <BlurBar className="h-3 w-28" />
                <BlurBar className="h-4 w-full" />
                <BlurBar className="h-4 w-11/12" />
                <BlurBar className="h-4 w-4/5" />
              </CardContent>
            </Card>
            <BlurBar className="h-6 w-2/3" />
            <BlurBar className="h-4 w-full" />
            <BlurBar className="h-4 w-full" />
            <BlurBar className="h-4 w-5/6" />
            <BlurBar className="h-36 w-full rounded-xl" />
          </div>
          <div className="hidden lg:block">
            <Card className="bg-card/60 backdrop-blur-md">
              <CardContent className="space-y-3 pt-4">
                <BlurBar className="h-3 w-24" />
                <BlurBar className="h-4 w-full" />
                <BlurBar className="h-4 w-5/6" />
                <BlurBar className="h-4 w-4/5" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (variant === "admin") {
    return (
      <div className={cn("space-y-6 py-4", className)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <BlurBar className="h-3 w-40" />
            <BlurBar className="h-8 w-36" />
            <BlurBar className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-2">
            <BlurBar className="h-8 w-24 rounded-lg" />
            <BlurBar className="h-8 w-32 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <Card key={idx} size="sm" className="bg-card/60 backdrop-blur-md">
              <CardContent className="space-y-2">
                <BlurBar className="h-3 w-20" />
                <BlurBar className="h-6 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-3">
          {[0, 1, 2].map((idx) => (
            <Card key={idx} className="bg-card/60 backdrop-blur-md">
              <CardHeader className="space-y-2">
                <BlurBar className="h-4 w-48" />
                <BlurBar className="h-5 w-2/3" />
                <BlurBar className="h-4 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (variant === "home") {
    return (
      <div className={cn("mx-auto max-w-4xl space-y-12 px-4 py-16 sm:px-6", className)}>
        <div className="space-y-5">
          <BlurBar className="h-6 w-64 rounded-full" />
          <BlurBar className="h-10 w-72" />
          <BlurBar className="h-5 w-full max-w-2xl" />
          <div className="flex gap-2.5">
            <BlurBar className="h-9 w-36 rounded-lg" />
            <BlurBar className="h-9 w-40 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((idx) => (
            <Card key={idx} className="bg-card/60 backdrop-blur-md">
              <CardHeader className="space-y-2">
                <BlurBar className="h-4 w-28" />
                <BlurBar className="h-5 w-2/3" />
              </CardHeader>
              <CardContent className="space-y-2">
                <BlurBar className="h-4 w-full" />
                <BlurBar className="h-4 w-4/5" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // "blog-list"
  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <BlurBar className="h-3 w-36" />
          <BlurBar className="h-9 w-28" />
          <BlurBar className="h-4 w-96 max-w-full" />
        </div>
        <BlurBar className="h-5 w-32 rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 pt-4 md:grid-cols-2">
        {[0, 1, 2].map((idx) => (
          <Card
            key={idx}
            className={cn(
              "bg-card/60 backdrop-blur-md",
              idx === 0 && "md:col-span-2"
            )}
          >
            <CardHeader className="space-y-3">
              <BlurBar className="h-3 w-48" />
              <BlurBar className="h-5 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-2.5">
              <BlurBar className="h-4 w-full" />
              <BlurBar className="h-4 w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
