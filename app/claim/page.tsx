import type { Metadata } from "next";
import { AuthHero } from "@/components/auth/auth-hero";
import { ClaimForm } from "@/components/auth/claim-form";

export const metadata: Metadata = { title: "Claim Bedrock", robots: { index: false } };

export default function ClaimPage() {
  return (
    <AuthHero
      eyebrow="Claim Bedrock"
      title="Create your passphrase."
      lead="This happens once. Use the passphrase Bedrock suggests, or your own of 8 characters or more."
    >
      <ClaimForm />
    </AuthHero>
  );
}
