import "server-only";
/**
 * Every capstone, in teaching order. Server only, since each part carries
 * its reference answer.
 */
import { maths1 } from "./maths-1";
import { maths2 } from "./maths-2";
import { maths3 } from "./maths-3";
import { maths4 } from "./maths-4";
import { maths5 } from "./maths-5";
import { maths6 } from "./maths-6";
import { maths7 } from "./maths-7";
import { maths8 } from "./maths-8";
import { maths9 } from "./maths-9";
import { mathematics1 } from "./mathematics-1";
import { mathematics10 } from "./mathematics-10";
import { mathematics2 } from "./mathematics-2";
import { mathematics3 } from "./mathematics-3";
import { mathematics4 } from "./mathematics-4";
import { mathematics5 } from "./mathematics-5";
import { mathematics6 } from "./mathematics-6";
import { mathematics7 } from "./mathematics-7";
import { mathematics8 } from "./mathematics-8";
import { mathematics9 } from "./mathematics-9";
import { python1 } from "./python-1";
import { python2 } from "./python-2";
import { python3 } from "./python-3";
import { python4 } from "./python-4";
import { python5 } from "./python-5";
import { python6 } from "./python-6";
import { python7 } from "./python-7";
import { python8 } from "./python-8";
import { python9 } from "./python-9";
import { software1 } from "./software-1";
import { software2 } from "./software-2";
import { software3 } from "./software-3";
import { software4 } from "./software-4";
import { software5 } from "./software-5";
import { software6 } from "./software-6";
import { software7 } from "./software-7";
import { software8 } from "./software-8";
import { software9 } from "./software-9";
import { software10 } from "./software-10";
import type { CapstoneSpec } from "./types";

export const CAPSTONES: CapstoneSpec[] = [
  python1,
  maths1,
  python2,
  maths2,
  python3,
  maths3,
  python4,
  maths4,
  python5,
  maths5,
  python6,
  maths6,
  python7,
  maths7,
  python8,
  maths8,
  python9,
  maths9,
  software1,
  mathematics1,
  software2,
  mathematics2,
  software3,
  mathematics3,
  software4,
  mathematics4,
  software5,
  mathematics5,
  software6,
  mathematics6,
  software7,
  mathematics7,
  software8,
  mathematics8,
  software9,
  mathematics9,
  software10,
  mathematics10,
];

export function capstoneSpec(id: string): CapstoneSpec | undefined {
  return CAPSTONES.find((c) => c.id === id);
}
