"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";
import { nameOfNextPage } from "@/lib/page-change";

/** Matches the serving-* animations in globals.css. */
const RISE_MS = 460;
const NAME_MS = 420;
const LIFT_MS = 700;
/** After the first time, the same moment passes quicker. */
const LATER_PACE = 0.8;
/** On a very slow connection, give the old page back rather than hide it for longer. */
const GIVE_UP_MS = 10_000;

interface Serving {
  id: number;
  name: string;
  pace: number;
  isLifting: boolean;
}

/**
 * The change between pages: a serving dome rises over the old page, its name lights up, and the lid
 * lifts off the new one. One screen-sized layer that only moves, and is gone afterwards, because the
 * menu is too long for phones to animate or photograph. Going back is left to the browser.
 */
export function ServingDome() {
  const router = useRouter();
  const pathname = usePathname();
  const [serving, setServing] = useState<Serving | null>(null);
  const count = useRef(0);
  /** Set while the screen is covered. Called when the new page is in place. */
  const lift = useRef<(() => void) | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const later = (action: () => void, ms: number) => timers.current.push(setTimeout(action, ms));
    const clear = () => timers.current.splice(0).forEach(clearTimeout);
    let isCovering = false;

    // Before the links' own handlers, which do nothing once the click is prevented
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link?.href || link.target || link.hasAttribute("download")) return;
      const to = new URL(link.href);
      const name = nameOfNextPage(to, new URL(location.href));
      if (!name || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      event.preventDefault();
      if (isCovering) return;
      isCovering = true;
      clear();
      const id = ++count.current;
      const pace = id === 1 ? 1 : LATER_PACE;
      const readableAt = performance.now() + (RISE_MS + NAME_MS) * pace;
      setServing({ id, name, pace, isLifting: false });

      later(() => {
        lift.current = () => {
          lift.current = null;
          clear();
          later(() => {
            isCovering = false;
            setServing((now) => now && { ...now, isLifting: true });
            later(() => setServing(null), LIFT_MS * pace);
          }, Math.max(0, readableAt - performance.now()));
        };
        later(() => lift.current?.(), GIVE_UP_MS);
        router.push(to.pathname + to.search + to.hash);
      }, RISE_MS * pace);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clear();
    };
  }, [router]);

  useEffect(() => {
    lift.current?.();
  }, [pathname]);

  if (!serving) return null;
  const letters = [...serving.name];

  return (
    <div
      key={serving.id}
      aria-hidden="true"
      className="serving"
      data-lifting={serving.isLifting || undefined}
      style={{ "--pace": serving.pace, "--letters": letters.length } as CSSProperties}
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
        <div className="serving-plate" />
        <div className="serving-glow" />
      </div>
    </div>
  );
}
