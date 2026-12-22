"use client";

import { useState } from "react";
import {
  codewords,
  entropy,
  HUFFMAN_LETTERS,
  HUFFMAN_NAMES,
  HUFFMAN_SOURCES,
  type HuffmanNode,
  huffmanStages,
  type HuffmanSource,
  ratio,
  show,
} from "@/lib/viz/information";
import { Choice, Readout, Reading, Steps } from "./controls";

const WIDTH = 340;
const LEVEL = 38;

type Placed = { node: HuffmanNode; x: number; depth: number; parent?: { x: number; depth: number }; bit?: number };

const depthOf = (node: HuffmanNode): number => (node.children ? 1 + Math.max(...node.children.map(depthOf)) : 0);

/** Where every node stands: leaves in a row of equal slots, each parent midway between its two, roots at the top. */
function placed(trees: readonly HuffmanNode[], slots: number): Placed[] {
  const out: Placed[] = [];
  let next = 0;
  const visit = (node: HuffmanNode, depth: number): Placed => {
    const at: Placed = { node, x: 0, depth };
    if (node.children) {
      const [left, right] = node.children.map((child) => visit(child, depth + 1));
      at.x = (left.x + right.x) / 2;
      Object.assign(left, { parent: at, bit: 0 });
      Object.assign(right, { parent: at, bit: 1 });
    } else {
      at.x = ((next++ + 0.5) * WIDTH) / slots;
    }
    out.push(at);
    return at;
  };
  for (const tree of trees) visit(tree, 0);
  return out;
}

/**
 * Huffman's algorithm, a join at a time: the two lightest trees become one,
 * until one is left, and the path from its root to a letter is the letter's
 * codeword. The readout sets the average length against the entropy. Built
 * for the lesson on source coding.
 */
export function HuffmanTree() {
  const [name, setName] = useState<HuffmanSource>("Halving");
  const [step, setStep] = useState(0);
  const weights = HUFFMAN_SOURCES[name];
  const total = weights.reduce((a, b) => a + b, 0);
  const stages = huffmanStages(weights);
  const trees = stages[step];
  const whole = stages[stages.length - 1];
  const deepest = depthOf(whole[0]);
  const nodes = placed(trees, weights.length);
  const words = codewords(trees);
  const done = step === stages.length - 1;
  const average = weights.reduce((sum, w, i) => sum + w * words[HUFFMAN_LETTERS[i]].length, 0);
  const H = entropy(weights.map((w) => w / total));
  const pick = (next: HuffmanSource) => {
    setName(next);
    setStep(0);
  };
  const lightest = [...trees].map((t) => t.weight).sort((a, b) => a - b);
  const y = (depth: number) => 20 + depth * LEVEL;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Source" options={HUFFMAN_NAMES} value={name} onChange={pick} />
      <Steps
        step={step}
        count={stages.length}
        onStep={setStep}
        next="Next join"
        where={`Join ${step} of ${stages.length - 1}`}
      />
      <svg
        viewBox={`0 0 ${WIDTH} ${y(deepest) + 34}`}
        role="img"
        aria-label={`${trees.length === 1 ? "One tree" : `${trees.length} trees`}. ${trees.map((t) => `${t.letters.split("").join(" and ")} with chance ${ratio(t.weight, total)}`).join("; ")}.`}
        className="w-full max-w-[420px]"
      >
        {nodes.map((n, i) =>
          n.parent ? (
            <g key={`e${i}`}>
              <line x1={n.parent.x} y1={y(n.parent.depth)} x2={n.x} y2={y(n.depth)} className="stroke-ink-faint" />
              <text
                x={(n.parent.x + n.x) / 2 + (n.bit === 0 ? -8 : 8)}
                y={(y(n.parent.depth) + y(n.depth)) / 2}
                textAnchor="middle"
                className="fill-link font-mono text-mono-label"
              >
                {n.bit}
              </text>
            </g>
          ) : null,
        )}
        {nodes.map((n, i) => {
          const text = ratio(n.node.weight, total);
          const w = Math.max(24, text.length * 8 + 6);
          return (
            <g key={`n${i}`}>
              <rect
                x={n.x - w / 2}
                y={y(n.depth) - 11}
                width={w}
                height={22}
                className={n.node.children ? "fill-raised stroke-hairline" : "fill-active-fill stroke-active-ink"}
              />
              <text
                x={n.x}
                y={y(n.depth) + 4}
                textAnchor="middle"
                className={`font-mono text-mono-label ${n.node.children ? "fill-ink-secondary" : "fill-active-ink"}`}
              >
                {text}
              </text>
              {n.node.children ? null : (
                <text x={n.x} y={y(n.depth) + 26} textAnchor="middle" className="fill-ink font-mono text-small">
                  {n.node.letters}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        {weights.map((w, i) => (
          <Reading key={HUFFMAN_LETTERS[i]} code label={HUFFMAN_LETTERS[i]}>
            {words[HUFFMAN_LETTERS[i]] || "–"}
          </Reading>
        ))}
        <Reading label="Entropy">{`${show(H)} bits`}</Reading>
        <Reading label="Average length">{done ? `${show(average / total)} bits` : "–"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {done
          ? `One tree is left. Read 0 for left and 1 for right on the way down to a letter: that is its codeword. ${
              Math.abs(average / total - H) < 1e-9
                ? "Every chance is a power of ½, so the average length is the entropy itself."
                : `The average length is ${show(average / total - H)} bits above the entropy.`
            }`
          : `The two lightest trees have chances ${ratio(lightest[0], total)} and ${ratio(lightest[1], total)}. They are joined next.`}
      </p>
    </div>
  );
}
