import type { Metadata } from "next";
import { SignupForm } from "@/components/features/auth-forms";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Sign up",
  description: "Create a Reyyan Graphix client account to track project inquiries.",
};

export default function SignupPage() {
  return (
    <section className="mx-auto w-[min(560px,calc(100%-2rem))] py-14 sm:py-20">
      <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Client portal</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
        Start a project<span className="text-gold">.</span>
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        Create an account, send your first inquiry from the contact form, and follow every update in
        your dashboard.
      </p>
      <SignupForm />
    </section>
  );
}
