/**
 * Bedrock against Axiom, element by element.
 *
 * Each entry names one kind of element (the top bar, a page eyebrow, the
 * primary button, a section label and so on), where it is on a page of each
 * app, and which computed styles must match, including the focus ring.
 * `scripts/axiom-baseline.mjs` measures a running Axiom and writes
 * `axiom-baseline.json`; `tests/e2e/axiom-parity.spec.ts` measures Bedrock
 * the same way and compares. Only the accent differs, so colours drawn from
 * it (links and the focus ring) are left out.
 */

/** The screen sizes of the end-to-end projects. */
export const SIZES = {
  mobile: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
  tablet: { viewport: { width: 1024, height: 768 } },
  desktop: { viewport: { width: 1440, height: 900 } },
};

/** The same page in each app. */
export const PAGES = {
  home: { axiom: "/", bedrock: "/", signedIn: true },
  signIn: { axiom: "/sign-in", bedrock: "/sign-in", signedIn: false },
  settings: { axiom: "/settings", bedrock: "/settings", signedIn: true },
  lesson: { axiom: "/lessons/f1.counting", bedrock: "/lab/mean-of-a-list", signedIn: true },
  // The tutor on a lesson: its launcher, then its panel, opened as it stays open between pages.
  tutorLauncher: { axiom: "/lessons/f1.counting", bedrock: "/lab/mean-of-a-list", signedIn: true },
  tutor: {
    axiom: "/lessons/f1.counting",
    bedrock: "/lab/mean-of-a-list",
    signedIn: true,
    session: { axiom: { "axiom.tutor.open": "1" }, bedrock: { "bedrock.tutor.open": "1" } },
  },
};

/** Sets a page's session storage before it loads, for a page that opens with the tutor open. */
export function openSession(values) {
  for (const [key, value] of Object.entries(values)) sessionStorage.setItem(key, value);
}

const TYPE = ["fontFamily", "fontSize", "lineHeight", "fontWeight", "letterSpacing", "textTransform"];
const INK = ["color"];
const FRAME = [
  "height",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderTopStyle",
  "borderBottomStyle",
  "borderTopLeftRadius",
];
const RULE_ABOVE = ["borderTopWidth", "borderTopStyle", "borderTopColor"];
const RULE_BELOW = ["borderBottomWidth", "borderBottomStyle", "borderBottomColor"];
const FILL = ["backgroundColor"];
const LEFT = ["left"];
/** Read with the element focused from the keyboard. */
const FOCUS = ["focus:outlineStyle", "focus:outlineWidth", "focus:outlineOffset"];

/**
 * Elements to compare. `axiom` and `bedrock` are Playwright selectors, and
 * the first match is measured.
 */
export const ELEMENTS = [
  // The top bar, the same on every page that has it.
  {
    id: "bar",
    page: "home",
    axiom: "body header >> nth=0",
    bedrock: "[data-part=bar]",
    props: [...FRAME, ...RULE_BELOW, ...LEFT],
  },
  { id: "wordmark", page: "home", axiom: "header a[href='/']", bedrock: "[data-part=bar] a[href='/']", props: [...TYPE, ...INK, ...LEFT] },
  {
    id: "bar link",
    page: "home",
    axiom: "header nav a >> nth=0",
    bedrock: "[data-part=bar-link]:visible >> nth=0",
    props: [...TYPE, "textDecorationLine", ...FOCUS],
  },
  // Home.
  { id: "home eyebrow", page: "home", axiom: "main > p >> nth=0", bedrock: "main [data-part=eyebrow] >> nth=0", props: [...TYPE, ...INK, ...LEFT] },
  { id: "home headline", page: "home", axiom: "main h1", bedrock: "main h1", props: [...TYPE, ...INK, "maxWidth", ...LEFT] },
  { id: "home lead", page: "home", axiom: "main p.text-lead", bedrock: "main [data-part=lead]", props: [...TYPE, ...INK, "maxWidth"] },
  {
    id: "primary button",
    page: "home",
    axiom: "main :is(a,button):has-text('Learn') >> nth=0",
    bedrock: "main [data-testid=learn]",
    props: [...TYPE, ...FRAME, ...FILL, "color", "columnGap", ...FOCUS],
  },
  { id: "status line", page: "home", axiom: "[data-testid=learn-line]", bedrock: "[data-testid=learn-line]", props: [...TYPE, ...INK] },
  { id: "footer", page: "home", axiom: "footer", bedrock: "[data-part=footer]", props: [...FRAME, ...RULE_ABOVE, ...LEFT] },
  { id: "footer line", page: "home", axiom: "footer span.uppercase", bedrock: "[data-part=footer] [data-part=eyebrow]", props: [...TYPE, ...INK] },
  // Signing in.
  { id: "sign-in eyebrow", page: "signIn", axiom: "main p.uppercase >> nth=0", bedrock: "main [data-part=eyebrow] >> nth=0", props: [...TYPE, ...INK, ...LEFT] },
  { id: "sign-in title", page: "signIn", axiom: "main h1", bedrock: "main h1", props: [...TYPE, ...INK] },
  { id: "sign-in lead", page: "signIn", axiom: "main h1 + p", bedrock: "main h1 + p", props: [...TYPE, ...INK] },
  { id: "field label", page: "signIn", axiom: "main label >> nth=0", bedrock: "main label >> nth=0", props: [...TYPE, ...INK] },
  {
    id: "text input",
    page: "signIn",
    axiom: "main input:visible >> nth=0",
    bedrock: "main input:visible >> nth=0",
    props: [...TYPE, ...INK, ...FRAME, "borderTopColor", ...FILL, "width", ...FOCUS],
  },
  {
    id: "submit button",
    page: "signIn",
    axiom: "main button[type=submit]",
    bedrock: "main button[type=submit]",
    props: [...TYPE, ...FRAME, ...FILL, "color"],
  },
  // Settings: a page header and hairline sections.
  { id: "page eyebrow", page: "settings", axiom: "main p.uppercase >> nth=0", bedrock: "main [data-part=eyebrow] >> nth=0", props: [...TYPE, ...INK] },
  { id: "page title", page: "settings", axiom: "main h1", bedrock: "main h1", props: [...TYPE, ...INK] },
  { id: "section", page: "settings", axiom: "main section >> nth=0", bedrock: "main section >> nth=0", props: [...FRAME.filter((p) => p !== "height"), ...RULE_ABOVE, "maxWidth"] },
  { id: "section label", page: "settings", axiom: "main section h2 >> nth=0", bedrock: "main section h2 >> nth=0", props: [...TYPE, ...INK] },
  {
    id: "segmented option",
    page: "settings",
    axiom: "main section button:has-text('Light')",
    bedrock: "main section [role=radio]:has-text('Light'), main section button:has-text('Light')",
    props: [...TYPE, ...INK, "height", "paddingLeft", "paddingRight"],
  },
  { id: "setting note", page: "settings", axiom: "main section p:has-text('Saved on this device')", bedrock: "main section p:has-text('Saved on this device')", props: [...TYPE, ...INK] },
  {
    id: "secondary button",
    page: "settings",
    axiom: "main section button:has-text('Sign out everywhere')",
    bedrock: "main section button:has-text('Sign out everywhere')",
    props: [...TYPE, ...FRAME, ...FILL, "color", "borderTopColor", ...FOCUS],
  },
  {
    id: "status tag",
    page: "settings",
    axiom: "main section span.border-tag-line >> nth=0",
    bedrock: "main section [data-part=status-tag] >> nth=0",
    props: [...TYPE, ...INK, ...FRAME, "borderTopColor", ...FILL, "columnGap"],
  },
  // A lesson.
  { id: "lesson eyebrow", page: "lesson", axiom: "article header p >> nth=0", bedrock: "article header [data-part=eyebrow]", props: [...TYPE, ...INK] },
  { id: "lesson title", page: "lesson", axiom: "article h1", bedrock: "article h1", props: [...TYPE, ...INK] },
  { id: "lesson dek", page: "lesson", axiom: "article header p.text-lead", bedrock: "article header [data-part=lead]", props: [...TYPE, ...INK] },
  { id: "lesson text", page: "lesson", axiom: ".lesson-body > p >> nth=0", bedrock: ".lesson-body > p:not([data-part]):visible >> nth=0", props: [...TYPE, ...INK] },
  { id: "lesson heading", page: "lesson", axiom: ".lesson-body > h2 >> nth=0", bedrock: ".lesson-body > h2:not([data-part]) >> nth=0", props: [...TYPE, ...INK, "marginTop"] },
  {
    id: "question frame",
    page: "lesson",
    axiom: ".lesson-frame >> nth=0",
    bedrock: ".lesson-frame[data-question] >> nth=0",
    props: ["paddingTop", "paddingBottom", "paddingLeft", "borderTopWidth", "borderTopStyle", "borderLeftWidth", ...FILL],
  },
  { id: "question label", page: "lesson", axiom: ".lesson-frame > p.font-mono >> nth=0", bedrock: ".lesson-frame[data-question] h3 >> nth=0", props: [...TYPE, ...INK] },
  // The tutor: a round launcher, then a panel beside the page or a sheet over it.
  {
    id: "tutor launcher",
    page: "tutorLauncher",
    axiom: "[data-testid=tutor-launcher]",
    bedrock: "[data-testid=tutor-launcher]",
    props: ["width", "height", "right", "borderTopLeftRadius", ...FILL, "color", ...FOCUS],
  },
  {
    id: "tutor panel",
    page: "tutor",
    axiom: "[data-testid=tutor-panel]",
    bedrock: "[data-testid=tutor-panel]",
    props: ["width", "height", "borderTopWidth", "borderLeftWidth", "borderTopStyle", "borderLeftStyle", ...FILL],
  },
  { id: "tutor header", page: "tutor", axiom: "[data-testid=tutor-panel] header", bedrock: "[data-testid=tutor-panel] header", props: [...FRAME, ...RULE_BELOW] },
  { id: "tutor title", page: "tutor", axiom: "[data-testid=tutor-panel] h2", bedrock: "[data-testid=tutor-panel] h2", props: [...TYPE, ...INK] },
  {
    id: "tutor close",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] header button",
    bedrock: "[data-testid=tutor-panel] header button",
    props: ["width", "height", "color", "borderTopLeftRadius", ...FOCUS],
  },
  {
    id: "tutor mode line",
    page: "tutor",
    axiom: "[data-testid=tutor-mode]",
    bedrock: "[data-testid=tutor-mode]",
    props: [...TYPE, ...INK, "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", ...RULE_BELOW],
  },
  {
    id: "tutor empty note",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] .overflow-y-auto > p >> nth=0",
    bedrock: "[data-testid=tutor-panel] .overflow-y-auto > p >> nth=0",
    props: [...TYPE, ...INK],
  },
  {
    id: "tutor message box",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] textarea",
    bedrock: "[data-testid=tutor-panel] textarea",
    props: [...TYPE, ...INK, ...FRAME, "borderTopColor", ...FILL, ...FOCUS],
  },
  { id: "tutor maths note", page: "tutor", axiom: "[data-testid=tutor-panel] form span", bedrock: "[data-testid=tutor-panel] form span", props: [...TYPE, ...INK] },
  {
    id: "tutor ask button",
    page: "tutor",
    axiom: "[data-testid=tutor-panel] form button[type=submit]",
    bedrock: "[data-testid=tutor-panel] form button[type=submit]",
    props: [...TYPE, ...FRAME, ...FILL, "color"],
  },
];

/** Vertical gaps between neighbours, in pixels: the spacing scale in use. */
export const GAPS = [
  { id: "bar to eyebrow is the page's own", page: "home", skip: true },
  { id: "eyebrow to headline", page: "home", from: "home eyebrow", to: "home headline" },
  { id: "headline to lead", page: "home", from: "home headline", to: "home lead" },
  { id: "lead to button", page: "home", from: "home lead", to: "primary button" },
  { id: "button to status line", page: "home", from: "primary button", to: "status line" },
  { id: "sign-in eyebrow to title", page: "signIn", from: "sign-in eyebrow", to: "sign-in title" },
  { id: "sign-in title to lead", page: "signIn", from: "sign-in title", to: "sign-in lead" },
  { id: "label to input", page: "signIn", from: "field label", to: "text input" },
  { id: "input to button", page: "signIn", from: "text input", to: "submit button" },
  { id: "page eyebrow to title", page: "settings", from: "page eyebrow", to: "page title" },
  { id: "page title to first section", page: "settings", from: "page title", to: "section" },
  { id: "section label to content", page: "settings", from: "section label", to: "segmented option" },
  { id: "lesson eyebrow to title", page: "lesson", from: "lesson eyebrow", to: "lesson title" },
  { id: "lesson title to dek", page: "lesson", from: "lesson title", to: "lesson dek" },
  { id: "tutor header to mode line", page: "tutor", from: "tutor header", to: "tutor mode line" },
].filter((gap) => !gap.skip);

/** Font names differ only by how each app loads Geist; compare the family. */
function family(value) {
  const first = value.split(",")[0].trim().replace(/['"]/g, "").toLowerCase();
  if (first.includes("mono")) return "geist mono";
  if (first.includes("geist")) return "geist";
  return first;
}

/** Measures every element of one page, in one app. */
export async function measure(page, pageName, app) {
  const results = {};
  for (const element of ELEMENTS.filter((e) => e.page === pageName)) {
    const locator = page.locator(element[app]).first();
    if ((await locator.count()) === 0) {
      results[element.id] = null;
      continue;
    }
    const styles = await locator.evaluate((node, props) => {
      const computed = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const out = { top: box.top, bottom: box.bottom };
      for (const prop of props.filter((p) => !p.startsWith("focus:"))) {
        out[prop] = prop === "left" ? `${Math.round(box.left)}px` : computed[prop];
      }
      const focusProps = props.filter((p) => p.startsWith("focus:"));
      if (focusProps.length > 0) {
        node.focus({ focusVisible: true });
        const focused = getComputedStyle(node);
        for (const prop of focusProps) out[prop] = focused[prop.slice("focus:".length)];
        node.blur();
      }
      return out;
    }, element.props);
    if (styles.fontFamily) styles.fontFamily = family(styles.fontFamily);
    results[element.id] = styles;
  }
  for (const gap of GAPS.filter((g) => g.page === pageName)) {
    const from = results[gap.from];
    const to = results[gap.to];
    results[`gap: ${gap.id}`] = from && to ? { gap: `${Math.round(to.top - from.bottom)}px` } : null;
  }
  for (const value of Object.values(results)) {
    if (value) {
      delete value.top;
      delete value.bottom;
    }
  }
  return results;
}
