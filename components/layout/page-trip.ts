/** One visitor's way from a tapped link to the next page. ServingDome runs it, and ServedPage waits for it. */
export interface PageTrip {
  /** The new page has downloaded and is about to be shown. */
  arrive: () => void;
  /** Settles once the dome hides the old page, so the new one can take its place. */
  covered: Promise<void>;
}

let trip: PageTrip | null = null;

export const currentTrip = () => trip;

export const setTrip = (next: PageTrip | null) => {
  trip = next;
};
