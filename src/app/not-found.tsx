import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="mx-auto grid w-[min(1120px,calc(100%-2rem))] place-items-center py-24">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">404</p>
          <CardTitle className="text-2xl">Page not found</CardTitle>
          <CardDescription>The page you’re looking for doesn’t exist (yet).</CardDescription>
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
