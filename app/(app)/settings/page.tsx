import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Passphrase, signed-in devices, theme and caps." />
      <EmptyState label="Arrives in phase 1" title="Settings arrive with sign-in">
        You will be able to change your passphrase, sign out other devices and adjust the caps.
      </EmptyState>
    </>
  );
}
