import type { Metadata } from "next";
import { LoginForm } from "@/components/features/auth-forms";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Log in",
  description: "Log in to track your Reyyan Graphix project inquiries.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <section className="mx-auto w-[min(560px,calc(100%-2rem))] py-14 sm:py-20">
      <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Client portal</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
        Welcome back<span className="text-gold">.</span>
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        Log in to follow your project inquiries from first message to final delivery.
      </p>
      {error === "auth" ? (
        <p
          role="alert"
          className="mt-6 rounded-md border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
        >
          That sign-in link has expired or was already used. Please log in with your password.
        </p>
      ) : null}
      <LoginForm next={next} />
    </section>
  );
}
