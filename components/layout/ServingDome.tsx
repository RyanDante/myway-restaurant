"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { nameOfNextPage } from "@/lib/page-change";
import { setTrip } from "./page-trip";

/** Times in milliseconds. The first change of a visit is the full moment, and later ones keep out of the way. */
const FULL = { rise: 460, read: 860, lift: 700 };
const BRIEF = { rise: 340, read: 500, lift: 520 };
/** If the new page is still not in place this long after the dome closed, lift it anyway. */
const GIVE_UP_MS = 6000;

type Stage = "waiting" | "covering" | "lifting";
interface Serving {
  id: number;
  name: string;
  stage: Stage;
  times: typeof FULL;
}

/**
 * The change between pages: a serving dome rises over the old page, the next page's name lights up, and
 * the lid lifts off the new one. The links still do the navigating, from the moment they are tapped. The
 * dome only rises once the new page has downloaded, so on a slow connection people keep the page they
 * were reading, with a gold thread across the top to show their tap was heard.
 *
 * It is one screen-sized layer that only moves, and is gone afterwards, because the menu is too long for
 * phones to animate or photograph. Going back is left to the browser.
 */
export function ServingDome() {
  const pathname = usePathname();
  const [serving, setServing] = useState<Serving | null>(null);
  /** Set while the screen is covered. Called when the new page is in place. */
  const lift = useRef<(() => void) | null>(null);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (action: () => void, ms: number) => timers.push(setTimeout(action, ms));
    let id = 0;
    let served = 0;

    const stop = () => {
      timers.splice(0).forEach(clearTimeout);
      setTrip(null);
      lift.current = null;
    };
    const cancel = () => {
      stop();
      setServing(null);
    };

    const start = (name: string) => {
      stop();
      const times = served ? BRIEF : FULL;
      const trip = { id: ++id, name, times };
      const show = (stage: Stage) => setServing({ ...trip, stage });
      let uncover = () => {};
      const covered = new Promise<void>((resolve) => (uncover = resolve));
      let hasArrived = false;

      setTrip({
        covered,
        // Called while React renders the new page, so the work waits until that is over
        arrive: () => {
          if (hasArrived) return;
          hasArrived = true;
          later(() => {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
              lift.current = cancel;
              return uncover();
            }
            served++;
            const readableAt = performance.now() + times.read;
            show("covering");
            later(() => {
              lift.current = () => {
                stop();
                later(() => {
                  show("lifting");
                  later(() => setServing(null), times.lift);
                }, Math.max(0, readableAt - performance.now()));
              };
              later(() => lift.current?.(), GIVE_UP_MS);
              uncover();
            }, times.rise);
          }, 0);
        },
      });
      show("waiting");
    };

    // Before the links' own handlers, so the trip is known by the time the new page renders
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link?.href || link.target || link.hasAttribute("download")) return;
      const name = nameOfNextPage(new URL(link.href), new URL(location.href));
      if (name) start(name);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", cancel);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", cancel);
      stop();
    };
  }, []);

  useLayoutEffect(() => {
    lift.current?.();
  }, [pathname]);

  if (!serving) return null;
  const { id, name, stage, times } = serving;
  if (stage === "waiting") return <div key={`${id}-wait`} aria-hidden="true" className="serving-thread" />;

  const letters = [...name];
  return (
    <div
      key={id}
      aria-hidden="true"
      className="serving"
      data-lifting={stage === "lifting" || undefined}
      style={
        { "--rise": `${times.rise}ms`, "--lift": `${times.lift}ms`, "--letters": letters.length } as CSSProperties
      }
    >
      <div className="serving-dome">
        <div className="serving-knob" />
        <div className="serving-name font-serif">
          {letters.map((letter, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <div className="serving-glow" />
      </div>
    </div>
  );
}
