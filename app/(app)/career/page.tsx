import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Career" };

export default function CareerPage() {
  return (
    <>
      <PageHeader eyebrow="Jobs" title="Career" description="Job readiness, matched roles and your resume." />
      <EmptyState label="Arrives in phase 7" title="The career page arrives with the job scans">
        A nightly scan will score current postings against your mastered skills and draft your resume.
      </EmptyState>
    </>
  );
}
