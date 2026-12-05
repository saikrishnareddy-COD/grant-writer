import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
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
  title: {
    default: "GrantWriter - AI-Powered Grant Applications",
    template: "%s | GrantWriter",
  },
  description: "Transform your CV into winning grant applications in minutes. Specialized for NSF GRFP, NIH F31, Fulbright, and university internal grants.",
  keywords: ["grant writing", "NSF GRFP", "NIH F31", "Fulbright", "AI grant writer", "research funding"],
  authors: [{ name: "GrantWriter" }],
  creator: "GrantWriter",
  publisher: "GrantWriter",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://grantwriter.ai",
    siteName: "GrantWriter",
    title: "GrantWriter - AI-Powered Grant Applications",
    description: "Transform your CV into winning grant applications in minutes.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GrantWriter - AI Grant Writing Assistant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GrantWriter - AI-Powered Grant Applications",
    description: "Transform your CV into winning grant applications in minutes.",
    images: ["/og-image.png"],
  },
  verification: {
    google: "your-google-verification-code",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}