import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import ConvexClientProvider from "../providers/ConvexClerkProvider";
import { dark } from "@clerk/themes";
import { Toaster } from "@/components/ui/sonner";
import AudioProvider from "@/providers/AudioProvider";
import {Manrope} from 'next/font/google'


const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const siteName = "Echo Verse";
const siteDescription =
  "Create, discover, and listen to AI‑generated podcasts with Echo Verse.";
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: siteName,
    template: "%s | Echo Verse",
  },
  description: siteDescription,
  keywords: [
    "Echo Verse",
    "podcast",
    "AI podcast",
    "text to speech",
    "audio generation",
    "discover podcasts",
  ],
  authors: [{ name: "Echo Verse" }],
  creator: "Echo Verse",
  applicationName: siteName,
  openGraph: {
    title: siteName,
    description: siteDescription,
    url: baseUrl,
    siteName: siteName,
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Echo Verse",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: ["/logo.png"],
    creator: "@echoverse",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/logo.png",
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={manrope.className}>
        <ClerkProvider
          appearance={{
            baseTheme: dark,
            variables: {
              colorBackground: "#15171c",
            },
          }}
        >
          <ConvexClientProvider>
            <AudioProvider>{children}</AudioProvider>
          </ConvexClientProvider>
          <Toaster richColors position="bottom-right" />
        </ClerkProvider>
      </body>
    </html>
  );
}
