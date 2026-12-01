import type { Metadata } from "next";
import { AuthHero } from "@/components/auth/auth-hero";
import { ClaimForm } from "@/components/auth/claim-form";

export const metadata: Metadata = { title: "Claim Bedrock", robots: { index: false } };

export default function ClaimPage() {
  return (
    <AuthHero eyebrow="Claim Bedrock" title="Create your passphrase">
      <ClaimForm />
    </AuthHero>
  );
}
