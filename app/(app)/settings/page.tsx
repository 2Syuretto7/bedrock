import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { ChangePassphraseForm } from "@/components/settings/change-passphrase-form";
import { Devices, DevicesFallback } from "@/components/settings/devices";
import { ThemeSwitch } from "@/components/settings/theme-switch";
import { PageHeader, SectionTitle } from "@/components/ui/page";

export const metadata: Metadata = { title: "Settings" };

/** A settings section, as in Axiom: a hairline above, a mono label, then the controls. */
function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="max-w-[720px] border-t border-hairline py-10">
      <SectionTitle id={id}>{title}</SectionTitle>
      {description ? <p className="mt-3 max-w-measure text-body text-ink-secondary">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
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
