import type { Metadata } from "next";
import { AppProviders } from "@/providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: "LifeQuest AI",
    template: "%s | LifeQuest AI"
  },
  description: "Your personal AI-powered productivity coach and second brain.",
  keywords: ["productivity", "AI coach", "habits", "goals", "tasks", "second brain", "journal"],
  authors: [{ name: "LifeQuest Team" }],
  creator: "LifeQuest",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "LifeQuest AI",
    description: "Your personal AI-powered productivity coach and second brain.",
    siteName: "LifeQuest AI",
    images: [{
      url: "/og-image.jpg", // We would have an actual og-image in public dir
      width: 1200,
      height: 630,
      alt: "LifeQuest AI Dashboard"
    }]
  },
  twitter: {
    card: "summary_large_image",
    title: "LifeQuest AI",
    description: "Your personal AI-powered productivity coach and second brain.",
    images: ["/og-image.jpg"]
  }
};

import { ProfileDrawer } from "@/components/profile/profile-drawer";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <AppProviders defaultTheme="system">
          {children}
          <ProfileDrawer />
        </AppProviders>
      </body>
    </html>
  );
}
