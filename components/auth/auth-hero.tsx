import type { CSSProperties, ReactNode } from "react";
import { SignedOutTopBar } from "@/components/shell/top-bar";

/**
 * The signed-out pages share the home page's hero: an eyebrow, a headline
 * that reveals word by word over the hairline grid, and one form.
 */
export function AuthHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  const words = title.split(" ");
  return (
    <div className="flex min-h-full flex-1 flex-col pt-topbar">
      <SignedOutTopBar />
      <main id="main" className="relative flex flex-1 flex-col overflow-hidden">
        <div aria-hidden="true" className="line-grid pointer-events-none absolute inset-0" />
        <section
          aria-labelledby="auth-title"
          className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-16 md:px-8 md:py-24"
        >
          <p className="font-mono text-eyebrow text-ink-faint uppercase">{eyebrow}</p>
          <h1 id="auth-title" className="mt-6 max-w-[14ch] text-h2-sm md:text-display">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                <span className="reveal-word">
                  <span style={{ "--i": index } as CSSProperties}>{word}</span>
                </span>
                {index < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <div className="mt-10 w-full max-w-[560px]">{children}</div>
        </section>
      </main>
    </div>
  );
}
