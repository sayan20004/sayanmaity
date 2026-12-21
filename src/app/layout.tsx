import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"

import { portfolioConfig } from "@/data/portfolio"
import { getSiteUrl } from "@/lib/site-url"
import { BlurPageLoader } from "@/components/blur-page-loader"
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"

import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: `${portfolioConfig.profile.name} — ${portfolioConfig.profile.role}`,
  description: portfolioConfig.profile.about,
  keywords: [
    portfolioConfig.profile.name,
    "Full-Stack Developer",
    "Next.js",
    "React",
    "TypeScript",
    "MongoDB",
    "MERN Stack",
  ],
  openGraph: {
    type: "website",
    title: `${portfolioConfig.profile.name} — ${portfolioConfig.profile.role}`,
    description: portfolioConfig.profile.about,
    siteName: portfolioConfig.profile.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${portfolioConfig.profile.name} — ${portfolioConfig.profile.role}`,
    description: portfolioConfig.profile.about,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <script src="https://echowidget.quantodesk.com/widget.js" data-key="a277eebc6968ce50a6c3877bec80b52e85796161"></script>
          <TooltipProvider>
            <SmoothScrollProvider>
              <BlurPageLoader>{children}</BlurPageLoader>
            </SmoothScrollProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
