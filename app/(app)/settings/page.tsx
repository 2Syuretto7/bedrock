import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { ChangePassphraseForm } from "@/components/settings/change-passphrase-form";
import { Devices, DevicesFallback } from "@/components/settings/devices";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { PageHeader, PageSection } from "@/components/ui/page";

export const metadata: Metadata = { title: "Settings" };

/** A settings section: the shared page section, kept to a readable width. */
function Section(props: { id: string; title: string; description?: string; children: ReactNode }) {
  return <PageSection {...props} className="max-w-[720px]" />;
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" />
      <Section id="appearance" title="Appearance">
        <ThemeSwitch />
      </Section>
      <Section
        id="devices"
        title="Signed-in devices"
        description="Each device stays signed in for 90 days after its last visit."
      >
        <Suspense fallback={<DevicesFallback />}>
          <Devices />
        </Suspense>
      </Section>
      <Section
        id="passphrase"
        title="Passphrase"
        description="Changing it signs out every other device."
      >
        <ChangePassphraseForm />
      </Section>
    </>
  );
}
