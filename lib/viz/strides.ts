/**
 * How a NumPy array's shape and strides map each element to a byte in one
 * block of memory, for the visual of the lesson on binding C++ to Python:
 * an array in C or Fortran order, and views of it that share its block, a
 * transpose and two slices. Every number here is checked against NumPy's
 * own in tests/unit/viz-cpp.test.ts.
 */

export const DTYPES = [
  { name: "int8", size: 1 },
  { name: "int32", size: 4 },
  { name: "float64", size: 8 },
] as const;
export type Dtype = (typeof DTYPES)[number]["name"];

export const SHAPES = ["2 × 3", "3 × 4"] as const;
export type ShapeName = (typeof SHAPES)[number];
const DIMS: Record<ShapeName, [number, number]> = { "2 × 3": [2, 3], "3 × 4": [3, 4] };

export const ORDERS = ["C", "F"] as const;
export type Order = (typeof ORDERS)[number];

export const VIEWS = ["a", "a.T", "a[:, ::2]", "a[1:, :]"] as const;
export type ViewName = (typeof VIEWS)[number];

export type View = {
  /** The base array's shape, and the number of elements in its block. */
  base: [number, number];
  shape: [number, number];
  /** Bytes to step for one more along each axis. */
  strides: [number, number];
  /** Where element [0, 0] of the view starts, in bytes from the start of the block. */
  start: number;
  itemsize: number;
  cContiguous: boolean;
  fContiguous: boolean;
};

const sizeOf = (dtype: Dtype) => DTYPES.find((d) => d.name === dtype)!.size;

/** Whether strides are those of a packed array in C order (last axis fastest) or Fortran order, ignoring axes of length 1 as NumPy does. */
function packed(shape: [number, number], strides: [number, number], itemsize: number, order: Order): boolean {
  const axes = order === "C" ? [1, 0] : [0, 1];
  let step = itemsize;
  for (const axis of axes) {
    if (shape[axis] !== 1 && strides[axis] !== step) return false;
    step *= shape[axis];
  }
  return true;
}

/** `np.arange(n, dtype=dtype).reshape(shape, order=order)`, then the view. */
export function view(shapeName: ShapeName, dtype: Dtype, order: Order, name: ViewName): View {
  const [rows, cols] = DIMS[shapeName];
  const itemsize = sizeOf(dtype);
  const base: [number, number] = [rows, cols];
  const strides: [number, number] = order === "C" ? [cols * itemsize, itemsize] : [itemsize, rows * itemsize];
  let shape: [number, number] = [rows, cols];
  let s: [number, number] = strides;
  let start = 0;
  if (name === "a.T") {
    shape = [cols, rows];
    s = [strides[1], strides[0]];
  } else if (name === "a[:, ::2]") {
    shape = [rows, Math.ceil(cols / 2)];
    s = [strides[0], strides[1] * 2];
  } else if (name === "a[1:, :]") {
    shape = [rows - 1, cols];
    start = strides[0];
  }
  return {
    base,
    shape,
    strides: s,
    start,
    itemsize,
    cContiguous: packed(shape, s, itemsize, "C"),
    fContiguous: packed(shape, s, itemsize, "F"),
  };
}

/** The byte where element [i, j] of the view starts. */
export const offset = (v: View, i: number, j: number) => v.start + i * v.strides[0] + j * v.strides[1];

/** Its value: the array was filled 0, 1, 2 and so on in memory order, so the value is its place in the block. */
export const valueAt = (v: View, i: number, j: number) => offset(v, i, j) / v.itemsize;
