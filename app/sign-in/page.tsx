import type { Metadata } from "next";
import { AuthHero } from "@/components/auth/auth-hero";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthHero
      eyebrow="Sign in"
      title="Welcome back."
      lead="Paste your passphrase to pick up exactly where you left off, on any device."
    >
      <SignInForm />
    </AuthHero>
  );
}
