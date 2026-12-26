import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Offline",
  description: "You are offline. Previously visited pages may still be available.",
};

/** Precached fallback shown by the service worker when navigation fails offline. */
export default function OfflinePage() {
  return (
    <div className="mx-auto grid w-[min(1120px,calc(100%-2rem))] place-items-center py-24">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Offline</p>
          <CardTitle className="text-2xl">You&apos;re offline</CardTitle>
          <CardDescription>
            No connection right now — pages you&apos;ve visited before may still open. Reconnect and
            try again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/" className={buttonVariants()}>
            Go home ↑
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
