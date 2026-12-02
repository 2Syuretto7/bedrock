import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePassphraseForm } from "@/components/settings/change-passphrase-form";
import { Devices, DevicesFallback } from "@/components/settings/devices";
import { Spending, SpendingFallback } from "@/components/settings/spending";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { PageHeader, PageSection } from "@/components/ui/page";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" />
      {/* As in Axiom, the sections sit in one column the measure wide. */}
      <div className="max-w-measure">
        <PageSection id="appearance" title="Appearance">
          <ThemeSwitch />
        </PageSection>
        <PageSection id="spending" title="Spending" description="What Bedrock spends each month, and any cap on it.">
          <Suspense fallback={<SpendingFallback />}>
            <Spending />
          </Suspense>
        </PageSection>
        <PageSection
          id="devices"
          title="Signed-in devices"
          description="Each device stays signed in for 90 days after its last visit."
        >
          <Suspense fallback={<DevicesFallback />}>
            <Devices />
          </Suspense>
        </PageSection>
        <PageSection
          id="passphrase"
          title="Passphrase"
          description="Changing it signs out every other device."
        >
          <ChangePassphraseForm />
        </PageSection>
      </div>
    </>
  );
}
