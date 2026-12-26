import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { IntroLoader } from "@/components/layout/intro-loader";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ryangraphix.vercel.app"),
  title: {
    default: "Reyyan Abbas | Web Developer & Designer | Reyyan Graphix",
    template: "%s | Reyyan Graphix",
  },
  description:
    "Syed Reyyan Abbas Rizvi builds websites, browser tools and graphic designs in Pakistan. Explore live projects and get in touch with Reyyan Graphix Designz.",
  applicationName: "Reyyan Graphix Designz",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Reyyan Graphix Designz",
    title: "Reyyan Abbas | Reyyan Graphix Designz",
    description: "Web development, graphic design and practical browser tools. Explore my work.",
    url: "https://ryangraphix.vercel.app/",
    images: [
      {
        url: "https://ryangraphix.vercel.app/previews/og.webp",
        width: 1200,
        height: 630,
        alt: "Reyyan Graphix Designz portfolio — selected work by Syed Reyyan Abbas Rizvi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reyyan Abbas | Reyyan Graphix Designz",
    description: "Web development, graphic design and practical browser tools. Explore my work.",
    images: ["https://ryangraphix.vercel.app/previews/og.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="app-loading flex min-h-full flex-col bg-paper font-sans text-ink antialiased">
        <IntroLoader />
        {/* No-JS visitors skip the loader instantly (content is SSR/static). */}
        <noscript>
          <style>{`#app-loader { display: none !important; }`}</style>
        </noscript>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
