"use client";

import React, { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { X } from "lucide-react";
import { useLang } from "@/components/use-lang";

interface SuccessDialogProps {
  open: boolean;
  onClose: () => void;
  /** Short text that circles the emblem, like the round badges on the home page. */
  badge: string;
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  /** An optional second action, shown beside the Done button. */
  action?: React.ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const card: Variants = {
  hidden: { opacity: 0, y: 48, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EASE, delayChildren: 0.45, staggerChildren: 0.09 },
  },
  exit: { opacity: 0, y: 24, scale: 0.97, transition: { duration: 0.22 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function Emblem({ badge, still }: { badge: string; still: boolean }) {
  const pathId = useId();
  const draw = (delay: number, duration: number) => ({
    initial: { pathLength: still ? 1 : 0 },
    animate: { pathLength: 1 },
    transition: { delay, duration, ease: EASE },
  });

  return (
    <div className="relative mx-auto h-32 w-32" aria-hidden="true">
      <div className="absolute inset-3 rounded-full bg-gold-500/20 blur-2xl" />
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full fill-gold-500"
        animate={still ? undefined : { rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <path id={pathId} d="M 50,50 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" fill="none" />
        {/* textLength spreads the words evenly around the whole circle */}
        <text fontSize="7" fontWeight="700">
          <textPath href={`#${pathId}`} textLength="260" lengthAdjust="spacing">
            {`${badge} • ${badge} • `.toUpperCase()}
          </textPath>
        </text>
      </motion.svg>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
        <motion.circle
          cx="50"
          cy="50"
          r="29"
          stroke="var(--gold-500)"
          strokeWidth="1.25"
          transform="rotate(-90 50 50)"
          {...draw(0.35, 0.9)}
        />
        <motion.path
          d="M38 51 L47 60 L63 41"
          stroke="var(--gold-300)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...draw(0.95, 0.45)}
        />
      </svg>
    </div>
  );
}

/** Uses the browser's own dialog, which keeps focus inside, closes on Escape and restores focus after. */
export function SuccessDialog({
  open,
  onClose,
  badge,
  title,
  description,
  children,
  action,
}: SuccessDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const lang = useLang();
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    doneRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Let the closing animation play first
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-white backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => dialogRef.current?.close()}>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            onClick={(event) => {
              if (event.target === event.currentTarget) onClose();
            }}
            className="flex h-full w-full overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              variants={card}
              initial={still ? "visible" : "hidden"}
              animate="visible"
              exit="exit"
              className="relative m-auto w-full max-w-md overflow-hidden rounded-2xl border border-gold-500/25 bg-neutral-950 px-6 pb-7 pt-9 text-center shadow-[0_30px_120px_rgba(197,168,55,0.18)] sm:px-9"
            >
              {/* A line of gold light opens across the top edge */}
              <motion.div
                initial={{ scaleX: still ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.25, duration: 0.9, ease: EASE }}
                className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold-300 to-transparent"
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(197,168,55,0.16),transparent_70%)]" />

              <button
                type="button"
                onClick={onClose}
                aria-label={lang === "fr" ? "Fermer" : "Close"}
                className="absolute right-3 top-3 z-10 cursor-pointer rounded-full p-2 text-neutral-400 transition-colors hover:text-gold-400"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative">
                <Emblem badge={badge} still={still} />

                <motion.h2
                  id={titleId}
                  variants={rise}
                  className="mt-5 font-serif text-3xl font-bold tracking-wide text-gold-400"
                >
                  {title}
                </motion.h2>

                <motion.div variants={rise} className="mx-auto my-5 flex max-w-60 items-center gap-3">
                  <span className="h-px flex-1 bg-linear-to-r from-transparent to-gold-500" />
                  <span className="h-2 w-2 rotate-45 border border-gold-500" />
                  <span className="h-px flex-1 bg-linear-to-l from-transparent to-gold-500" />
                </motion.div>

                <motion.p variants={rise} className="text-sm leading-relaxed text-neutral-300">
                  {description}
                </motion.p>

                {children && (
                  <motion.div variants={rise} className="mt-6">
                    {children}
                  </motion.div>
                )}

                <motion.div variants={rise} className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    ref={doneRef}
                    onClick={onClose}
                    className="flex-1 cursor-pointer rounded-xl bg-gold-500 py-3.5 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-gold-400"
                  >
                    {lang === "fr" ? "Terminé" : "Done"}
                  </button>
                  {action}
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
