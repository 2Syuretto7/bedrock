"use client";

import { useState } from "react";
import { commands, PROJECTS, type Stage, STAGES, SYMBOL_WORDS } from "@/lib/viz/build";
import { Choice, CodeLines, Printed } from "./controls";

const TITLES = PROJECTS.map((p) => p.title);

/**
 * A C project of a few files built a step at a time, as gcc builds it:
 * the source, main.c after the preprocessor, each object file's symbols as
 * nm lists them, and what the linker makes of them. Built for the lesson
 * on compiling and linking.
 */
export function BuildSteps() {
  const [title, setTitle] = useState(TITLES[0]);
  const [stage, setStage] = useState<Stage>("Source");
  const project = PROJECTS.find((p) => p.title === title)!;
  const typed = commands(project, stage);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Project" options={TITLES} value={title} onChange={setTitle} />
      <Choice label="Step" options={[...STAGES]} value={stage} onChange={setStage} />
      {typed.length > 0 && (
        <p className="font-mono text-small text-ink-secondary">
          {typed.map((c) => (
            <span key={c} className="block">
              $ {c}
            </span>
          ))}
        </p>
      )}
      {stage === "Source" && project.files.map((f) => <CodeLines key={f.name} lines={f.lines} label={f.name} />)}
      {stage === "Preprocess" && (
        <CodeLines
          lines={["… stdio.h's declarations, several hundred lines …", ...project.preprocessed]}
          faint={(i) => i === 0}
          label="main.c after the preprocessor"
        />
      )}
      {stage === "Compile and assemble" && (
        <div role="region" aria-label="Symbols" tabIndex={0} className="overflow-x-auto">
          <table className="w-full border-collapse font-mono text-small">
            <caption className="sr-only">
              Each object file&rsquo;s symbols as nm lists them, and what each letter means
            </caption>
            <thead>
              <tr className="border-b border-hairline text-left text-ink-faint">
                {["File", "Letter", "Symbol", "Meaning"].map((h) => (
                  <th key={h} scope="col" className="py-1 pr-3 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(project.symbols).flatMap(([file, symbols]) =>
                symbols.map((s) => (
                  <tr key={`${file}-${s.name}`} className="border-b border-hairline text-ink">
                    <td className="py-1 pr-3 text-ink-faint">{file}</td>
                    <td className="py-1 pr-3">{s.type}</td>
                    <th scope="row" className="py-1 pr-3 text-left font-normal">
                      {s.name}
                    </th>
                    <td className="py-1 font-sans">{SYMBOL_WORDS[s.type]}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}
      {stage === "Link" &&
        (project.link.ok ? (
          <Printed text={project.link.output} label="What ./prog prints" />
        ) : (
          <Printed
            text={`/usr/bin/ld: … ${project.link.error}\ncollect2: error: ld returned 1 exit status`}
            label="The linker's error, shortened"
          />
        ))}
      <p aria-live="polite" className="text-small text-ink-secondary">
        {stage === "Source" &&
          "The files as written. Only .c files are compiled; a header is pasted into each file that includes it."}
        {stage === "Preprocess" &&
          "The preprocessor pastes in each included file and replaces each macro by its text, before any C is compiled."}
        {stage === "Compile and assemble" &&
          "Each .c file becomes an object file on its own: machine code, and a table of the names it defines and the names it uses."}
        {stage === "Link" &&
          (project.link.ok
            ? "The linker matched every name used in one file with its one definition in another, and wrote the program."
            : `The linker stopped: ${project.link.error}. Every file compiled, but the pieces do not fit together.`)}
      </p>
    </div>
  );
}
