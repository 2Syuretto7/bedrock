import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { PlayIcon, SettingsIcon } from "@/components/ui/icons";
import { Field, Input } from "@/components/ui/input";
import { Tex, TexBlock } from "@/components/maths/tex";
import { PageHeader, SectionTitle } from "@/components/ui/page";
import { Kbd, StatusTag, Tag, type Status } from "@/components/ui/status-tag";
import { MathsFieldDemo } from "./maths-demo";

export const metadata: Metadata = { title: "Design kit" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = title.toLowerCase().replace(/\s+/g, "-");
  return (
    <section aria-labelledby={id} className="border-b border-hairline py-10">
      <SectionTitle id={id}>{title}</SectionTitle>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const typeScale = [
  ["text-display", "Display", "md:text-display text-h3-lg"],
  ["text-h3", "Heading 3", "text-h3"],
  ["text-h5", "Heading 5", "text-h5"],
  ["text-page-title", "Page title", "text-page-title"],
  ["text-lead", "Lead paragraph", "text-lead"],
  ["text-body", "Body text for reading", "text-body"],
  ["text-small", "Small text for descriptions", "text-small"],
  ["text-mono-label", "MONO LABEL", "font-mono text-mono-label uppercase"],
] as const;

const swatches = [
  ["canvas", "bg-canvas"],
  ["raised", "bg-raised"],
  ["hairline", "bg-hairline"],
  ["input", "bg-input"],
  ["ink-faint", "bg-ink-faint"],
  ["ink", "bg-ink"],
  ["accent-800", "bg-accent-800"],
  ["accent-600", "bg-accent-600"],
  ["accent-300", "bg-accent-300"],
  ["accent-100", "bg-accent-100"],
  ["success", "bg-success"],
  ["warning", "bg-warning"],
  ["error", "bg-error"],
] as const;

const statuses: Status[] = ["mastered", "learning", "due", "locked", "live", "building", "failed", "idle"];

export default function KitPage() {
  return (
    <>
      <PageHeader
        eyebrow="Reference"
        title="Design kit"
        description="Every token and component Bedrock is built from, in one place."
      />

      <Section title="Type">
        <ul className="flex flex-col gap-5">
          {typeScale.map(([token, sample, classes]) => (
            <li key={token} className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-8">
              <span className="w-40 shrink-0 font-mono text-mono-label text-ink-faint">{token}</span>
              <span className={`min-w-0 ${classes}`}>{sample}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-px border border-hairline bg-hairline sm:grid-cols-4 lg:grid-cols-7">
          {swatches.map(([name, classes]) => (
            <li key={name} className="flex flex-col bg-canvas">
              <span className={`h-14 border-b border-hairline ${classes}`} />
              <span className="px-2 py-2 font-mono text-mono-label text-ink-faint">{name}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Learn</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary" icon={<SettingsIcon size={16} />}>
            Tertiary
          </Button>
          <Button variant="ghost" icon={<PlayIcon size={16} />}>
            Run
          </Button>
          <Button size="sm">Small primary</Button>
          <Button disabled>Disabled</Button>
          <ButtonLink href="/graph" variant="secondary">
            Open the graph
          </ButtonLink>
        </div>
      </Section>

      <Section title="Links">
        <ArrowLink href="/progress">See your progress</ArrowLink>
      </Section>

      <Section title="Inputs">
        <div className="grid max-w-[480px] gap-6">
          <Field label="Passphrase" htmlFor="kit-passphrase" hint="Seven words, separated by spaces.">
            <Input id="kit-passphrase" placeholder="correct horse battery staple" autoComplete="off" />
          </Field>
          <Field label="With an error" htmlFor="kit-error" error="That passphrase does not match.">
            <Input id="kit-error" aria-invalid="true" aria-describedby="kit-error-error" defaultValue="wrong words" />
          </Field>
        </div>
      </Section>

      <Section title="Maths">
        <div className="flex max-w-[680px] flex-col gap-4 text-body text-ink-secondary">
          <p>
            Inline maths sits in a sentence, such as <Tex>{"e^{i\\pi} + 1 = 0"}</Tex> or the derivative{" "}
            <Tex>{"\\tfrac{d}{dx} x^n = n x^{n-1}"}</Tex>.
          </p>
          <TexBlock>{"\\mathbf{A}\\mathbf{v} = \\lambda \\mathbf{v}, \\qquad \\operatorname{softmax}(z)_i = \\frac{e^{z_i}}{\\sum_{j} e^{z_j}}"}</TexBlock>
          <TexBlock>{"\\int_0^1 x^2 \\, dx = \\left[ \\frac{x^3}{3} \\right]_0^1 = \\frac{1}{3}"}</TexBlock>
        </div>
        <div className="mt-8">
          <MathsFieldDemo />
        </div>
      </Section>

      <Section title="Status">
        <div className="flex flex-wrap gap-3">
          {statuses.map((status) => (
            <StatusTag key={status} status={status} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Tag>Beta</Tag>
          <Tag>Track 01</Tag>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
          <CopyButton value="b3b88b5dc14d" label="Copy commit" />
        </div>
      </Section>

      <Section title="Surfaces">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-hairline p-6">
            <p className="text-h5">Hairline panel</p>
            <p className="mt-2 text-small text-ink-faint">Layout is drawn with 1 px lines, not fills or shadows.</p>
          </div>
          <div className="border border-hairline bg-raised p-6">
            <p className="text-h5">Raised surface</p>
            <p className="mt-2 text-small text-ink-faint">Used for code, menus and the command palette.</p>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto border border-code-line bg-code-bg p-4 font-mono text-log text-code-ink">
          <code>
            <span className="text-code-keyword">def</span>
            {" mean(xs):\n    "}
            <span className="text-code-keyword">return</span>
            {" sum(xs) / len(xs)\n\nmean(["}
            <span className="text-code-number">3</span>
            {", "}
            <span className="text-code-number">4</span>
            {"])  "}
            <span className="text-code-muted"># 3.5</span>
            {"\nprint("}
            <span className="text-code-string">&quot;done&quot;</span>
            {")"}
          </code>
        </pre>
      </Section>
    </>
  );
}
