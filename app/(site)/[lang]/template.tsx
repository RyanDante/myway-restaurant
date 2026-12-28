"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { barePath } from "@/lib/i18n";

export default function PageTemplate({ children }: { children: React.ReactNode }) {
  // The menu is about 90 screens tall on a phone, too much to animate as one piece
  const isTall = barePath(usePathname()) === "/menu";
  return (
    <motion.div
      initial={isTall ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: "easeOut", duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}
export { PageTemplate };
