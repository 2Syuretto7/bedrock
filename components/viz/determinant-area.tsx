"use client";

import { useState } from "react";
import { det2, inverse2, type Mat2, qText, signed, vecText } from "@/lib/viz/linear";
import { Arrow } from "./arrow";
import { Readout, Reading, Slider } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

/**
 * The determinant as an area: set the four entries of a 2 by 2 matrix and
 * see the unit square sent to the parallelogram its columns span. The
 * determinant is that area, negative when the square is flipped over, and
 * 0 when it is flattened, which is exactly when the matrix has no
 * inverse. Built for the lesson on inverses and determinants.
 */
export function DeterminantArea() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [d, setD] = useState(2);
  const m: Mat2 = [
    [a, b],
    [c, d],
  ];
  const det = det2(m);
  const inverse = inverse2(m);
  const c1: [number, number] = [a, c];
  const c2: [number, number] = [b, d];
  const corners = [[0, 0], c1, [a + b, c + d], c2];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Slider code label="a" value={a} min={-3} max={3} onChange={setA} display={signed(a)} />
        <Slider code label="b" value={b} min={-3} max={3} onChange={setB} display={signed(b)} />
        <Slider code label="c" value={c} min={-3} max={3} onChange={setC} display={signed(c)} />
        <Slider code label="d" value={d} min={-3} max={3} onChange={setD} display={signed(d)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -6, xMax: 6, yMin: -6, yMax: 6 }}
          every={2}
          label={`The unit square sent to the parallelogram with corners at the origin, ${vecText(c1)}, ${vecText([a + b, c + d])} and ${vecText(c2)}, of area ${Math.abs(det)}.`}
        >
          {(p) => (
            <>
              <polygon
                points={corners.map(([x, y]) => `${p.x(x)},${p.y(y)}`).join(" ")}
                className="fill-active-fill stroke-ink-secondary"
                fillOpacity={0.6}
              />
              <Arrow p={p} from={[0, 0]} to={c1} name="column 1" className="stroke-link fill-link" />
              <Arrow
                p={p}
                from={[0, 0]}
                to={c2}
                name="column 2"
                className="stroke-ink-secondary fill-ink-secondary"
                dashed
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A</span>
            <MatrixGrid label="The matrix A" rows={m.map((r) => r.map(signed))} />
          </div>
          <Reading code label="det A = ad − bc">
            {`${signed(a)} × ${signed(d)} − ${signed(b)} × ${signed(c)} = ${signed(det)}`}
          </Reading>
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A⁻¹</span>
            {inverse ? (
              <MatrixGrid label="The inverse of A" rows={inverse.map((r) => r.map(qText))} />
            ) : (
              <span>none</span>
            )}
          </div>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {det === 0
          ? "The determinant is 0: the columns lie on one line, or one is 0, so the square is flattened and has no area. Points that were different land on the same place, so nothing can undo the matrix: it is singular, with no inverse."
          : `The square becomes a parallelogram of area ${Math.abs(det)}, so the matrix scales every area by ${Math.abs(det)}${
              det < 0
                ? ", and the determinant is negative because the square is also flipped over: going round it, column 1 then column 2 now turn clockwise."
                : "."
            } The inverse is the matrix with a and d swapped and b and c negated, divided by ${signed(det)}.`}
      </p>
    </div>
  );
}
