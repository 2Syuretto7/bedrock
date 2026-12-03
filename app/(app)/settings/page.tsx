import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePassphraseForm } from "@/components/settings/change-passphrase-form";
import { Devices } from "@/components/settings/devices";
import { InstallApp } from "@/components/settings/install-app";
import { AiSpending, CloudSpending, SpendingFallback } from "@/components/settings/spending";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { PageHeader, PageSection } from "@/components/ui/page";

export const metadata: Metadata = { title: "Settings" };

/**
 * As Axiom's Settings: appearance, this device, AI spending and devices, in
 * one column the measure wide. Bedrock adds what Axiom has no need of: the
 * cap on cloud runs, and changing the passphrase.
 */
export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" />
      <div className="max-w-measure">
        <PageSection title="Appearance">
          <ThemeSwitch />
        </PageSection>
        <PageSection title="On this device">
          <InstallApp />
        </PageSection>
        <PageSection title="AI spending">
          <Suspense fallback={<SpendingFallback />}>
            <AiSpending />
          </Suspense>
        </PageSection>
        <PageSection title="Cloud spending">
          <CloudSpending />
        </PageSection>
        <PageSection title="Devices">
          <Suspense fallback={<p className="text-body text-ink-faint">Checking devices…</p>}>
            <Devices />
          </Suspense>
        </PageSection>
        <PageSection title="Passphrase">
          <p className="text-body text-ink-secondary">Changing it signs out every other device.</p>
          <div className="mt-5">
            <ChangePassphraseForm />
          </div>
        </PageSection>
      </div>
    </>
  );
}
