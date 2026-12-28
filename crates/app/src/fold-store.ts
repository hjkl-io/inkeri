// Which headings are folded in each page, kept on this device so that a page
// opens as it was left. When the device is paired the same goes on the
// space's list (`space-folds`), for the person's other devices.

const KEY = "inkeri.folds";
/** Pages remembered; the ones folded longest ago go first. */
const MOST = 400;

type Stored = Record<string, string[]>;

function read(): Stored {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Stored) : {};
  } catch {
    return {};
  }
}

const clean = (headings: unknown): string[] =>
  Array.isArray(headings) ? headings.filter((heading): heading is string => typeof heading === "string") : [];

/** The headings folded in `page` when it was last seen. */
export function foldsOf(page: string): string[] {
  return clean(read()[page]);
}

/** Keeps them; false when they were so already. */
export function keepFolds(page: string, headings: string[]): boolean {
  const all = read();
  if (JSON.stringify(clean(all[page])) === JSON.stringify(headings)) return false;
  delete all[page];
  if (headings.length > 0) all[page] = headings;
  const kept = Object.fromEntries(Object.entries(all).slice(-MOST));
  try {
    window.localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // Not remembered: the page opens with nothing folded.
  }
  return true;
}
