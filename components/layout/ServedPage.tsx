"use client";

import { use, useState } from "react";
import { currentTrip } from "./page-trip";

/**
 * Wraps each page. After a tapped link it first renders when the page has downloaded, so waiting here
 * keeps the old page on screen, readable, until the dome has covered it.
 */
export function ServedPage({ children }: { children: React.ReactNode }) {
  // Kept from the first render, so a page already on screen never waits for the next trip
  const [trip] = useState(currentTrip);
  if (trip) {
    trip.arrive();
    use(trip.covered);
  }
  return children;
}
