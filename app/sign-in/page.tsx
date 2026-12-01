import type { Metadata } from "next";
import { AuthHero } from "@/components/auth/auth-hero";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthHero eyebrow="Sign in" title="Welcome back">
      <SignInForm />
    </AuthHero>
  );
}
