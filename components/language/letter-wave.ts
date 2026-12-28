/**
 * The language change: a wave spreads from the switch, each letter turns to gold and goes out like
 * an ember, then the new words light up the same way. It colours text ranges with the browser's
 * highlight feature, so the page's elements are never touched and React keeps working on them.
 */

/** From just lit to gone. The colours are the ::highlight() rules in globals.css. */
const STAGES = ["letters-1", "letters-2", "letters-3", "letters-4", "letters-gone"];
const GONE = STAGES.length;
const STAGE_MS = 55;
const SPREAD_MS = 420;
const JITTER_MS = 130;
/** Long pages in small text move two or three letters together, so phones stay smooth. */
const MAX_PIECES = 2200;

export interface Point {
  x: number;
  y: number;
}

interface Piece {
  range: StaticRange;
  delay: number;
  stage: number;
}

const supported = () => typeof CSS !== "undefined" && "highlights" in CSS && typeof Highlight !== "undefined";

/** Every letter on screen, with a delay that grows with its distance from the switch. */
function visibleLetters(origin: Point): Piece[] {
  const { innerWidth: width, innerHeight: height } = window;
  const reach = Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y));
  const words: { node: Text; start: number; text: string; box: DOMRect }[] = [];
  let letters = 0;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (node) =>
    node.nodeValue?.trim() && !node.parentElement?.closest("script, style, noscript, option, textarea")
      ? NodeFilter.FILTER_ACCEPT
      : NodeFilter.FILTER_REJECT,
  );
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const around = node.parentElement!.getBoundingClientRect();
    if (around.bottom < 0 || around.top > height || around.right < 0 || around.left > width) continue;
    for (const { 0: text, index: start } of node.data.matchAll(/\S+/g)) {
      range.setStart(node, start);
      range.setEnd(node, start + text.length);
      const box = range.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > height || box.right < 0 || box.left > width) continue;
      words.push({ node, start, text, box });
      letters += text.length;
    }
  }

  const size = Math.max(1, Math.ceil(letters / MAX_PIECES));
  return words.flatMap(({ node, start, text, box }) => {
    const pieces: Piece[] = [];
    const characters = [...text];
    let offset = 0;
    for (let i = 0; i < characters.length; i += size) {
      const end = offset + characters.slice(i, i + size).join("").length;
      const x = box.left + (box.width * i) / characters.length;
      const distance = Math.hypot(x - origin.x, box.top - origin.y) / reach;
      pieces.push({
        range: new StaticRange({
          startContainer: node,
          startOffset: start + offset,
          endContainer: node,
          endOffset: start + end,
        }),
        delay: distance * SPREAD_MS + Math.random() * JITTER_MS,
        stage: 0,
      });
      offset = end;
    }
    return pieces;
  });
}

export function clearLetters() {
  if (supported()) STAGES.forEach((name) => CSS.highlights.delete(name));
}

function play(origin: Point, leaving: boolean): Promise<void> {
  clearLetters();
  const highlights = STAGES.map((name) => {
    const highlight = new Highlight();
    CSS.highlights.set(name, highlight);
    return highlight;
  });
  const pieces = visibleLetters(origin);
  // The new words must start hidden, before the browser first paints them
  if (!leaving) {
    for (const piece of pieces) {
      piece.stage = GONE;
      highlights[GONE - 1].add(piece.range);
    }
  }

  return new Promise((resolve) => {
    let started: number | undefined;
    let isDone = false;
    const finish = () => {
      if (isDone) return;
      isDone = true;
      if (!leaving) clearLetters();
      resolve();
    };
    // Browsers stop drawing while a tab is hidden. The language must still change.
    setTimeout(finish, SPREAD_MS + JITTER_MS + GONE * STAGE_MS + 400);
    const draw = (now: number) => {
      if (isDone) return;
      started ??= now;
      let moving = false;
      for (const piece of pieces) {
        const steps = Math.min(GONE, Math.max(0, Math.ceil((now - started - piece.delay) / STAGE_MS)));
        const stage = leaving ? steps : GONE - steps;
        if (steps < GONE) moving = true;
        if (stage === piece.stage) continue;
        if (piece.stage > 0) highlights[piece.stage - 1].delete(piece.range);
        if (stage > 0) highlights[stage - 1].add(piece.range);
        piece.stage = stage;
      }
      if (moving) requestAnimationFrame(draw);
      else finish();
    };
    requestAnimationFrame(draw);
  });
}

/** Older browsers get a plain fade instead. */
const fade = (leaving: boolean) =>
  document.body
    .animate({ opacity: leaving ? [1, 0] : [0, 1] }, { duration: 260, easing: "ease-in-out", fill: leaving ? "forwards" : "none" })
    .finished.then((animation) => {
      if (!leaving) document.body.getAnimations().forEach((other) => other !== animation && other.cancel());
    });

export const lettersLeave = (origin: Point): Promise<void> => (supported() ? play(origin, true) : fade(true));
export const lettersArrive = (origin: Point): Promise<void> => (supported() ? play(origin, false) : fade(false));
