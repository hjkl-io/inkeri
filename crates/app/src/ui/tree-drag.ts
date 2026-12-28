// Dragging a page or a folder in the sidebar into another folder, or out of
// all of them.
//
// A mouse drags once it has moved a little. A finger scrolls the list when it
// moves, so it has to rest on the row for a moment first; after that the row
// comes along. What is under the pointer when it is let go says where it
// goes: a folder, anything inside an open folder, or the list itself for no
// folder at all. A full list has no room of its own, so the heading of the
// section stands for it as well.

import { isWithin, parentOf } from "../folders";
import { create } from "./dom";

export interface TreeDragOptions {
  onMovePage(noteId: string, folder: string): void;
  /** `into` is the folder it goes into, `""` for none. */
  onMoveFolder(path: string, into: string): void;
}

const SLOP = 6;
/** How long a finger rests on a row before the row is taken along. */
const HOLD_MS = 380;
/** A finger that moves this far before that is scrolling. */
const HOLD_SLOP = 10;

interface Held {
  pointer: number;
  x: number;
  y: number;
  page: string | null;
  folder: string | null;
  /** The folder it is in now. */
  from: string;
  label: string;
  timer: number;
  ghost: HTMLElement | null;
  /** Where it would go; `null` for nowhere new. */
  to: string | null;
}

export function attachTreeDrag(host: HTMLElement, options: TreeDragOptions): void {
  let held: Held | null = null;
  const root = document.documentElement;
  const header = host.parentElement?.querySelector(":scope > .section-header") ?? null;

  const mark = (to: string | null) => {
    for (const row of host.querySelectorAll("[data-drop]")) row.removeAttribute("data-drop");
    host.removeAttribute("data-drop");
    if (to === null) return;
    if (to === "") host.dataset.drop = "true";
    else host.querySelector<HTMLElement>(`.folder-row[data-folder="${CSS.escape(to)}"]`)?.setAttribute("data-drop", "true");
  };

  const stop = () => {
    if (!held) return;
    window.clearTimeout(held.timer);
    held.ghost?.remove();
    mark(null);
    delete root.dataset.dragging;
    held = null;
  };

  /** The folder under this point, `""` for the list itself, `null` outside it. */
  const under = (x: number, y: number): string | null => {
    const at = document.elementFromPoint(x, y);
    if (!at) return null;
    if (at.closest(".section-header") === header) return "";
    if (!host.contains(at)) return null;
    const row = at.closest<HTMLElement>(".folder-row[data-folder]");
    if (row) return row.dataset.folder ?? "";
    return at.closest<HTMLElement>(".tree-group[data-folder]")?.dataset.folder ?? "";
  };

  const aim = (x: number, y: number) => {
    if (!held?.ghost) return;
    held.ghost.style.left = `${x + 12}px`;
    held.ghost.style.top = `${y + 8}px`;
    let to = under(x, y);
    // Where it is already, or a folder into itself, is no move.
    if (to === held.from) to = null;
    if (to !== null && held.folder !== null && isWithin(to, held.folder)) to = null;
    if (to !== held.to) mark(to);
    held.to = to;
  };

  const lift = () => {
    if (!held || held.ghost) return;
    window.clearTimeout(held.timer);
    root.dataset.dragging = "";
    held.ghost = create("div", "tree-ghost", held.label);
    document.body.append(held.ghost);
    aim(held.x, held.y);
  };

  host.addEventListener("pointerdown", (event) => {
    if (held || event.button !== 0 || !(event.target instanceof Element)) return;
    const row = event.target.closest<HTMLElement>(".page-row[data-page], .folder-row[data-folder]");
    if (!row || !host.contains(row)) return;
    const folder = row.dataset.folder ?? null;
    held = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      page: row.dataset.page ?? null,
      folder,
      from: folder === null ? (row.dataset.in ?? "") : parentOf(folder),
      label: row.querySelector(".page-title, .folder-name")?.textContent ?? "",
      timer: 0,
      ghost: null,
      to: null,
    };
    if (event.pointerType === "touch") held.timer = window.setTimeout(lift, HOLD_MS);
  });

  window.addEventListener("pointermove", (event) => {
    if (!held || event.pointerId !== held.pointer) return;
    if (!held.ghost) {
      const far = Math.hypot(event.clientX - held.x, event.clientY - held.y);
      if (event.pointerType === "touch") {
        // It moved before it had rested: the list scrolls.
        if (far > HOLD_SLOP) stop();
        return;
      }
      if (far < SLOP) return;
      lift();
    }
    aim(event.clientX, event.clientY);
  });

  // A finger that has taken a row along does not scroll the list with it.
  window.addEventListener(
    "touchmove",
    (event) => {
      if (held?.ghost) event.preventDefault();
    },
    { passive: false },
  );

  const end = (event: PointerEvent) => {
    if (!held || event.pointerId !== held.pointer) return;
    const { ghost, page, folder, to } = held;
    if (ghost && event.type === "pointerup") aim(event.clientX, event.clientY);
    const target = held.to ?? to;
    stop();
    if (!ghost) return;
    // What is let go is not a click on the row under it.
    const swallow = (click: Event) => {
      click.stopPropagation();
      click.preventDefault();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", swallow, true), 60);
    if (event.type !== "pointerup" || target === null) return;
    if (page !== null) options.onMovePage(page, target);
    else if (folder !== null) options.onMoveFolder(folder, target);
  };
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);

  window.addEventListener(
    "keydown",
    (event) => {
      if (!held?.ghost || event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      held.ghost.remove();
      mark(null);
      // The press is still on: it ends without a move, and without a click.
      held.to = null;
      held.page = null;
      held.folder = null;
    },
    true,
  );

  // Resting a finger on a row may also ask for its menu.
  host.addEventListener(
    "contextmenu",
    (event) => {
      if (!held?.ghost) return;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
}
