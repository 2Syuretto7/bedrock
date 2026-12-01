import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { ChangePassphraseForm } from "@/components/settings/change-passphrase-form";
import { Devices, DevicesFallback } from "@/components/settings/devices";
import { PageHeader, SectionTitle } from "@/components/ui/page";

export const metadata: Metadata = { title: "Settings" };

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-b border-hairline py-10">
      <SectionTitle id={id}>{title}</SectionTitle>
      <p className="mt-2 max-w-[540px] text-small text-ink-faint">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Your passphrase and signed-in devices." />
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
