import { seeded } from "@/engine/review/random";

/** Requests in each quarter of a second, for six seconds. */
export const ARRIVALS = {
  "a burst": [12, ...Array<number>(23).fill(0)],
  "one after another": Array<number>(24).fill(1),
  "two bursts": Array.from({ length: 24 }, (_, i) => (i === 0 || i === 12 ? 8 : 0)),
};
export type Arrival = keyof typeof ARRIVALS;
/** Quarters of a second in one second. */
const PER_SECOND = 4;

export type Tick = { tokens: number; let: number; refused: number };

/**
 * A token bucket: it holds up to `size` tokens and gains `rate` a second,
 * and each request takes one or is refused. `tokens` is what is left after
 * the requests of that quarter of a second.
 */
export function bucket(size: number, rate: number, arrival: Arrival): Tick[] {
  let tokens = size;
  return ARRIVALS[arrival].map((asked, i) => {
    if (i > 0) tokens = Math.min(size, tokens + rate / PER_SECOND);
    const through = Math.min(asked, Math.floor(tokens));
    tokens -= through;
    return { tokens, let: through, refused: asked - through };
  });
}

/** How clients whose request failed choose when to try again. */
export const POLICIES = ["every second", "1, 2, 4, 8 seconds", "a random part of that"] as const;
export type Policy = (typeof POLICIES)[number];
export const CLIENTS = 100;
/** The server is down until this second, and then answers so many requests in each. */
export const BACK_AT = 5;
export const CAPACITY = 20;
const LONGEST_WAIT = 8;

export type Wave = { asked: number; served: number };

/**
 * A hundred clients that all fail at second 0 and try again as the policy
 * says, second by second until every one has been served.
 */
export function retryWaves(policy: Policy): Wave[] {
  const rng = seeded(7);
  const waves: Wave[] = [];
  const due = Array.from({ length: CLIENTS }, () => ({ at: 0, tries: 0 }));
  while (due.length > 0) {
    due.sort((a, b) => a.at - b.at);
    const { at, tries } = due.shift()!;
    const second = Math.floor(at);
    while (waves.length <= second) waves.push({ asked: 0, served: 0 });
    const wave = waves[second];
    wave.asked += 1;
    if (second >= BACK_AT && wave.served < CAPACITY) {
      wave.served += 1;
      continue;
    }
    const longest = policy === POLICIES[0] ? 1 : Math.min(LONGEST_WAIT, 2 ** tries);
    due.push({ at: at + (policy === POLICIES[2] ? rng.next() * longest : longest), tries: tries + 1 });
  }
  return waves;
}
