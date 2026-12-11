/**
 * A std::vector<int> as g++'s library grows it, for the visual of the
 * lesson on C++ from C: a push onto a full vector moves every element to a
 * block twice its size (or 1, when empty), reserve asks for an exact
 * capacity, clear and pop_back keep the block, and shrink_to_fit moves to a
 * block of exactly the size. Every step is held against a real program run
 * by g++ in tests/unit/viz-cpp.test.ts.
 */

export const VECTOR_OPS = ["push_back", "pop_back", "reserve(8)", "clear()", "shrink_to_fit()"] as const;
export type VectorOp = (typeof VECTOR_OPS)[number];

/** The most cells the visual draws: a push that would need more is unavailable. */
export const MOST_CAPACITY = 32;

export type VectorState = {
  values: number[];
  capacity: number;
  /** The value the next push_back adds. */
  next: number;
  /** Elements moved to a new block so far, and pushes so far. */
  moved: number;
  pushes: number;
};

export type VectorStep = {
  state: VectorState;
  /** Whether this step moved the vector to a new block. */
  reallocated: boolean;
  note: string;
};

export const EMPTY: VectorState = { values: [], capacity: 0, next: 1, moved: 0, pushes: 0 };

/** Whether an operation can be done from this state, within what the visual draws. */
export function allowed(state: VectorState, op: VectorOp): boolean {
  if (op === "pop_back") return state.values.length > 0;
  if (op === "push_back")
    return state.values.length < state.capacity || Math.max(1, 2 * state.values.length) <= MOST_CAPACITY;
  return true;
}

const moves = (n: number) => (n === 1 ? "1 element" : `${n} elements`);

/** One operation on the vector: its new state, whether it reallocated, and what happened, in words. */
export function apply(state: VectorState, op: VectorOp): VectorStep {
  const size = state.values.length;
  const moveTo = (capacity: number, values: number[], extra: Partial<VectorState> = {}): VectorState => ({
    ...state,
    ...extra,
    values,
    capacity,
    moved: state.moved + size,
  });
  switch (op) {
    case "push_back": {
      const values = [...state.values, state.next];
      const pushed = { next: state.next + 1, pushes: state.pushes + 1 };
      if (size < state.capacity)
        return {
          state: { ...state, ...pushed, values },
          reallocated: false,
          note: `There was room, so push_back wrote ${state.next} into the next free slot. Nothing moved.`,
        };
      const capacity = Math.max(1, 2 * size);
      return {
        state: moveTo(capacity, values, pushed),
        reallocated: true,
        note:
          size === 0
            ? `The vector had no block, so push_back asked for one with room for 1 and wrote ${state.next} into it.`
            : `The vector was full at ${size}, so push_back asked for a block of ${capacity}, moved ${moves(size)} across, freed the old block, then wrote ${state.next}. A pointer or reference into the old block now dangles.`,
      };
    }
    case "pop_back":
      return {
        state: { ...state, values: state.values.slice(0, -1) },
        reallocated: false,
        note: "pop_back removed the last element. The block stays the same size.",
      };
    case "reserve(8)":
      if (state.capacity >= 8)
        return {
          state,
          reallocated: false,
          note: `The capacity is already ${state.capacity}, at least 8, so reserve(8) does nothing.`,
        };
      return {
        state: moveTo(8, state.values),
        reallocated: true,
        note: `reserve(8) asked for a block of exactly 8 and moved ${moves(size)} across. The next ${8 - size} pushes need no move.`,
      };
    case "clear()":
      return {
        state: { ...state, values: [] },
        reallocated: false,
        note: `clear() made the size 0 but kept the block of ${state.capacity}, ready to fill again.`,
      };
    case "shrink_to_fit()":
      if (state.capacity === size)
        return { state, reallocated: false, note: "There is no spare capacity, so shrink_to_fit() does nothing." };
      return {
        state: moveTo(size, state.values),
        reallocated: true,
        note:
          size === 0
            ? "shrink_to_fit() gave the whole block back, since the vector is empty."
            : `shrink_to_fit() moved ${moves(size)} to a block of exactly ${size} and freed the old one.`,
      };
  }
}

/** The steps of a list of operations from an empty vector. */
export function run(ops: VectorOp[]): VectorStep[] {
  const out: VectorStep[] = [];
  let state = EMPTY;
  for (const op of ops) {
    const step = apply(state, op);
    out.push(step);
    state = step.state;
  }
  return out;
}
