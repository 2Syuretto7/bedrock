/**
 * The box a lesson scrolls in, and the reader's place in it.
 *
 * The box is made once for a lesson and moved whole between layouts: when a
 * laptop window narrows past tablet width, or a tablet turns, the new
 * layout's pane takes the same box, so the lesson inside stays mounted
 * (answers typed but not yet checked, the state of each visual) and the
 * reader stays at the same place, with the keyboard where it was.
 *
 * The place is an element at the top of the pane and how far it sits from
 * the top, noted as the reader scrolls. Whenever the pane changes width (a
 * new layout, the window resized, the tutor opened, the divider dragged) the
 * lesson reflows, and the pane scrolls to put that element back where it
 * was. Browsers try to do this themselves, but give up when the padding
 * around the lesson changes at a breakpoint, and a box moved to a new place
 * on the page always starts again at the top.
 */

/** Where the reader is: an element at the top of the pane, and how far it sits below the pane's top edge. */
type Place = { element: Element; offset: number };

export type LessonScroller = {
  /** The scrolling box itself. */
  element: HTMLDivElement;
  /** Puts the box in a layout's pane, at the reader's place. Returns what to do as the pane leaves. */
  mount(pane: HTMLElement): () => void;
  /** Notes the reader's place as they scroll, and keeps it as the pane changes width. Returns the stop. */
  watch(): () => void;
};

/**
 * The element at the top of the pane: going down from the pane, the first
 * child that reaches below the pane's top edge, until one starts on screen.
 */
function placeIn(scroller: HTMLElement): Place | null {
  const top = scroller.getBoundingClientRect().top;
  let level: Element = scroller;
  let found: Element | null = null;
  for (;;) {
    const next = Array.from(level.children).find((child) => child.getBoundingClientRect().bottom > top);
    if (!next) break;
    found = next;
    if (next.getBoundingClientRect().top >= top) break;
    level = next;
  }
  return found ? { element: found, offset: found.getBoundingClientRect().top - top } : null;
}

/**
 * Whatever sits inside the box, visually hidden labels included, is placed
 * against it (`relative`), so scrolls with it and never reaches past the
 * screen to make the page itself longer. Beside the editor, reaching the
 * end of the lesson stops there (`overscroll-contain`): the editor and
 * output stay where they are.
 */
export function makeLessonScroller(): LessonScroller {
  const element = document.createElement("div");
  element.tabIndex = 0;
  element.dataset.testid = "lesson-scroll";
  element.className = "relative min-h-0 flex-1 overflow-y-auto md:overscroll-contain";

  let place: Place | null = null;
  // Where returning to the place last left the box, so that move is not taken for the reader's own.
  let returnedTo: number | null = null;
  let focused: HTMLElement | null = null;

  function returnToPlace() {
    if (!place || !element.contains(place.element) || element.clientHeight === 0) return;
    const top = element.getBoundingClientRect().top;
    element.scrollTop += place.element.getBoundingClientRect().top - top - place.offset;
    returnedTo = element.scrollTop;
  }

  function onScroll() {
    if (returnedTo !== null && Math.abs(element.scrollTop - returnedTo) < 1) return;
    returnedTo = null;
    place = placeIn(element);
  }

  return {
    element,
    mount(pane) {
      pane.append(element);
      returnToPlace();
      if (focused && element.contains(focused)) focused.focus({ preventScroll: true });
      focused = null;
      return () => {
        // Still on the page here: the old layout leaves after this.
        const active = document.activeElement;
        focused = active instanceof HTMLElement && element.contains(active) ? active : null;
      };
    },
    watch() {
      let width = element.clientWidth;
      // Only a change of width reflows the lesson. A change of height alone,
      // as when a phone's keyboard opens, leaves the browser to bring the
      // field being typed in into view.
      const resizes = new ResizeObserver(() => {
        const now = element.clientWidth;
        if (now === width) return;
        width = now;
        returnToPlace();
      });
      resizes.observe(element);
      element.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        resizes.disconnect();
        element.removeEventListener("scroll", onScroll);
      };
    },
  };
}
