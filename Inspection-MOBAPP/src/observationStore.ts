// A tiny in-memory store for the observation-capture hand-off between the
// Edit Parameter screen and the Capture Observation screen. It exists so the
// two screens can share the working set of samples without threading a
// callback through navigation params.
//
// It is deliberately shaped like a single-record repository (get / set /
// subscribe) so that when a real database is added, only this file changes:
// `get` becomes a query, `set` becomes a write, and `subscribe` becomes a
// live query / cache invalidation — the screens keep calling the same API.

export interface CapturedSample {
  /** 0-based sample slot, i.e. index 0 => "S1". */
  index: number;
  /** Measured observation value as entered (kept as string; UI-only). */
  value: string;
  /** Optional photo URI for this sample. */
  photo?: string;
}

let samples: CapturedSample[] = [];
const listeners = new Set<() => void>();

export const observationStore = {
  get(): CapturedSample[] {
    return samples;
  },
  set(next: CapturedSample[]) {
    // Keep only real entries (a value or a photo), sorted by slot, so the
    // Edit screen always renders a clean, ordered list.
    samples = [...next]
      .filter(s => s.value.trim() !== "" || s.photo)
      .sort((a, b) => a.index - b.index);
    listeners.forEach(l => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
